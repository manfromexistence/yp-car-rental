<?php
/**
 * Plugin Name: YP Mobile API
 * Requires PHP: 8.1
 */
defined('ABSPATH') || exit;

final class YP_Mobile_API {
    static function error($message, $status=400) {
        return new WP_Error('yp_mobile', $message, ['status'=>$status]);
    }
    static function role($user) {
        if (user_can($user,'manage_options')) return 'admin';
        return user_can($user,'yp_inspect') || in_array('staff',$user->roles,true) ? 'staff' : 'customer';
    }
    static function allow($r,$roles) {
        if (!is_ssl()) return self::error('HTTPS required',403);
        if (!$roles) return true;
        $header=$r->get_header('authorization');
        if (!preg_match('/^Bearer ([a-f0-9]{64})$/D',$header,$match)) return self::error('Sign in required',401);
        $session=get_transient('yp_'.hash('sha256',$match[1]));
        $user=$session ? get_user_by('id',$session[0]) : false;
        if (!$user || !WP_Application_Passwords::get_user_application_password($user->ID,$session[1]))
            return self::error('Session expired',401);
        wp_set_current_user($user->ID);
        return in_array(self::role($user),$roles,true) ?: self::error('Access denied',403);
    }
    static function login($r) {
        $key='yp_login_'.hash('sha256',$_SERVER['REMOTE_ADDR']??'');
        $tries=(int)get_transient($key);
        if ($tries>=10) return self::error('Try again in 10 minutes',429);
        $uuid=null;
        $capture=static function($user,$item)use(&$uuid){$uuid=$item['uuid'];};
        add_action('application_password_did_authenticate',$capture,10,2);
        $user=wp_authenticate_application_password(null,sanitize_text_field($r['username']), (string)$r['password']);
        remove_action('application_password_did_authenticate',$capture);
        if (!$uuid || !($user instanceof WP_User)) {
            set_transient($key,$tries+1,600);
            return self::error('Invalid WordPress application password or account',401);
        }
        $token=bin2hex(random_bytes(32));
        set_transient('yp_'.hash('sha256',$token),[$user->ID,$uuid],HOUR_IN_SECONDS);
        return ['role'=>self::role($user),'token'=>$token,'email'=>$user->user_email,'fullName'=>$user->display_name];
    }
    static function vehicles() {
        $fleet=[];
        $type=apply_filters('yp_vehicle_type','car-services');
        foreach(get_posts(['post_type'=>$type,'post_status'=>'publish','numberposts'=>-1]) as $p){
            $id=$p->ID;
            $v=(array)get_post_meta($id,'_yp_specs',true);
            $v=array_intersect_key($v,array_flip(['category','year','seats','transmission','fuel','mpg','features','gallery','location','rating','reviews','mileage','subtitle','status']));
            $v+=['name'=>get_the_title($id),'imageUrl'=>get_the_post_thumbnail_url($id,'large')?:'',
                'gallery'=>[],'features'=>[],'mileage'=>0,'rating'=>0,'reviews'=>0,'subtitle'=>'','location'=>'',
                'year'=>0,'mpg'=>0,'seats'=>0,'category'=>'','transmission'=>'','fuel'=>'','plate'=>'','vin'=>'',
                'documents'=>(object)[],'gps'=>(object)[],'status'=>'Maintenance',
                'dailyPrice'=>(float)get_post_meta($id,'_yp_daily',true),'weeklyPrice'=>(float)get_post_meta($id,'_yp_weekly',true)];
            $v['addOns']=[];
            foreach((array)get_post_meta($id,'_yp_addons_weekly',true) as $code=>$rate){
                if (is_numeric($rate)&&$rate>=0) $v['addOns'][]=['id'=>(string)$code,'name'=>ucwords(str_replace('_',' ',$code)),'pricePerWeek'=>(float)$rate,'description'=>''];
            }
            $v=apply_filters('yp_mobile_vehicle',$v,$p);
            $v['id']=(string)$id;
            foreach (['rating','weeklyPrice','dailyPrice','mileage','reviews'] as $field) $v[$field]=(float)$v[$field];
            if (!$v['gallery']) $v['gallery']=[$v['imageUrl']];
            if (!$v['weeklyPrice']) $v['weeklyPrice']=round($v['dailyPrice']*7,2);
            $fleet[]=$v;
        }
        return $fleet;
    }
    static function bookings() {
        $q=['post_type'=>'yp_booking','post_status'=>'private','numberposts'=>-1];
        if (self::role(wp_get_current_user())==='customer') $q['author']=get_current_user_id();
        return array_map(fn($p)=>get_post_meta($p->ID,'_yp_record',true),get_posts($q));
    }
    static function date($r,$key) {
        $s=$r[$key.'Date'].' '.$r[$key.'Time'];
        foreach(['Y-m-d h:i A','Y-m-d g:i A','Y-m-d H:i'] as $f){
            $t=DateTimeImmutable::createFromFormat('!'.$f,$s,wp_timezone());
            if ($t && $t->format($f)===$s) return $t;
        }
        return null;
    }
    static function quote($r) {
        $id=(string)$r['vehicleId'];
        $v=array_column(self::vehicles(),null,'id')[$id]??null;
        $a=self::date($r,'pickup'); $b=self::date($r,'return');
        if (!$v || $v['status']!=='Available') return self::error('Vehicle unavailable',409);
        if (!$a || !$b || $a->getTimestamp()<time() || $b<=$a) return self::error('Select valid future dates');
        $days=(int)ceil(($b->getTimestamp()-$a->getTimestamp())/86400);
        if ($days>365) return self::error('Rental exceeds one year');
        foreach(get_posts(['post_type'=>'yp_booking','post_status'=>'private','numberposts'=>-1,'meta_key'=>'_yp_vehicle','meta_value'=>$id]) as $p){
            $record=get_post_meta($p->ID,'_yp_record',true);
            if (!in_array($record['status'],['Cancelled','Failed','Completed'],true) && self::date($record,'pickup')<$b && self::date($record,'return')>$a)
                return self::error('Dates already reserved',409);
        }
        $addons=$r['addOnIds']??[];
        if (!is_array($addons)||array_filter($addons,fn($x)=>!is_string($x))) return self::error('Invalid extras');
        // A site adapter must check external inventory and return authoritative amounts.
        $price=apply_filters('yp_mobile_quote',null,$v,$a,$b,$addons,$r);
        // Only opt in for vehicles whose authoritative inventory is held by this plugin.
        if ($price===null && get_post_meta((int)$id,'_yp_mobile_inventory',true)==='yes') {
            $tax=get_post_meta((int)$id,'_yp_tax_percent',true);
            if (!is_numeric($tax)||$tax<0||$v['dailyPrice']<=0||$v['weeklyPrice']<=0)
                return self::error('Missing tax or rental rates',503);
            $rates=(array)get_post_meta((int)$id,'_yp_addons_weekly',true);
            $extras=0;
            foreach(array_unique($addons) as $extra) {
                if (!is_numeric($rates[$extra]??null)||$rates[$extra]<0) return self::error('Extra unavailable');
                $extras+=round($rates[$extra]*100)*ceil($days/7);
            }
            $seasons=(array)get_post_meta((int)$id,'_yp_seasons',true);
            $base=0;
            for($i=0;$i<$days;){
                $date=$a->modify("+$i days")->format('Y-m-d');
                $last=$a->modify('+'.($i+6).' days')->format('Y-m-d');
                $week=$i+7<=$days;
                $daily=$v['dailyPrice'];
                foreach($seasons as $season){
                    if (!is_array($season)) continue;
                    if ($season['from']<=$last && $season['to']>=$date) $week=false;
                    if ($season['from']<=$date && $date<=$season['to']){
                        if (!is_numeric($season['daily'])||$season['daily']<=0) return self::error('Invalid seasonal rate',503);
                        $daily=$season['daily'];
                    }
                }
                $base+=round(($week?$v['weeklyPrice']:$daily)*100);
                $i+=$week?7:1;
            }
            $price=['baseAmount'=>$base/100,'addOnsAmount'=>$extras/100,'taxAmount'=>round(($base+$extras)*$tax/100)/100];
        }
        if (is_wp_error($price)) return $price;
        if (!is_array($price)) return self::error('Rental pricing adapter is not configured',503);
        $out=['days'=>$days]; $total=0;
        foreach(['baseAmount','addOnsAmount','taxAmount'] as $k) {
            if (!is_numeric($price[$k]??null)||$price[$k]<0) return self::error('Invalid rental price',503);
            $out[$k]=round($price[$k],2);
            $total+=round($out[$k]*100);
        }
        if (!$total) return self::error('No rate configured',503);
        return $out+['totalAmount'=>$total/100];
    }
    static function locked($r,$fn) {
        global $wpdb;
        $key='yp_mobile_'.get_current_blog_id().'_'.absint($r['vehicleId']);
        if (!$r['vehicleId'] || !$wpdb->get_var($wpdb->prepare('SELECT GET_LOCK(%s,5)',$key))) return self::error('Vehicle busy',409);
        try {return $fn($r);} finally {$wpdb->get_var($wpdb->prepare('SELECT RELEASE_LOCK(%s)',$key));}
    }
    static function create($r) {
        $price=self::quote($r);
        if (is_wp_error($price)) return $price;
        if (!is_numeric($r['totalAmount']) || round($r['totalAmount']*100)!==round($price['totalAmount']*100)) return self::error('Refresh the quote',409);
        $u=wp_get_current_user();
        $record=$price+['vehicleId'=>(string)$r['vehicleId'],'vehicleName'=>get_the_title((int)$r['vehicleId']),
            'customerId'=>(string)$u->ID,'customerName'=>$u->display_name,'customerEmail'=>$u->user_email,
            'status'=>'Pending','inspectionStatus'=>'Pending','createdAt'=>gmdate('c'),'addOnIds'=>$r['addOnIds']??[]];
        foreach(['pickupDate','returnDate','pickupTime','returnTime','pickupLocation','returnLocation','paymentMethod'] as $k)
            $record[$k]=sanitize_text_field($r[$k]);
        $id=wp_insert_post(['post_type'=>'yp_booking','post_status'=>'private','post_author'=>$u->ID,'post_title'=>$record['vehicleName']],true);
        if (is_wp_error($id)) return $id;
        $record['id']=(string)$id;
        if (!add_post_meta($id,'_yp_vehicle',$record['vehicleId']) || !add_post_meta($id,'_yp_record',wp_slash($record))) {
            wp_delete_post($id,true); return self::error('Booking was not saved',500);
        }
        do_action('yp_mobile_booking_created',$id,$record);
        return $record;
    }
    static function inspect($r) {
        $id=absint($r['bookingId']);
        $b=get_post_meta($id,'_yp_record',true);
        $stage=$r['stage'];
        if (get_post_type($id)!=='yp_booking'||!$b||$b['vehicleId']!==(string)$r['vehicleId']||
            (['Pickup'=>'Confirmed','Return'=>'Active'][$stage]??false)!==$b['status']) return self::error('Invalid booking or stage',409);
        if (!in_array($r['condition'],['Good','Minor Issue','Damage'],true)||!is_numeric($r['fuelLevel'])||
            $r['fuelLevel']<0||$r['fuelLevel']>100||!is_int($r['mileage'])||$r['mileage']<0) return self::error('Invalid inspection');
        $photos=$r['photos'];
        if (!is_array($photos)||count($photos)>6) return self::error('Maximum six photos');
        foreach($photos as $data){
            if (!is_string($data)||strlen($data)>3000000||!preg_match('~^data:image/(jpeg|png|webp);base64,~',$data,$m)) return self::error('Use JPEG, PNG or WebP up to 2 MB');
            $bytes=base64_decode(substr($data,strlen($m[0])),true);
            if (!$bytes||(@getimagesizefromstring($bytes)['mime']??'')!=='image/'.$m[1]) return self::error('Invalid image');
        }
        $inspection=['inspector'=>get_current_user_id(),'stage'=>$stage,'condition'=>$r['condition'],'mileage'=>$r['mileage'],
            'fuelLevel'=>$r['fuelLevel'],'notes'=>sanitize_textarea_field($r['notes']),'photos'=>$photos,'at'=>gmdate('c')];
        $mid=add_post_meta($id,'_yp_inspection',wp_slash($inspection));
        if (!$mid) return self::error('Inspection storage failed',500);
        $b['inspectionStatus']='Completed'; $b['inspectionCondition']=$r['condition'];
        $b['status']=$stage==='Pickup'?'Active':'Completed';
        if (!update_post_meta($id,'_yp_record',wp_slash($b))) {
            delete_metadata_by_mid('post',$mid); return self::error('Inspection update failed',500);
        }
        return ['id'=>(string)$mid];
    }
    static function overview(){
        $list=self::bookings();
        $active=array_column(array_filter($list,fn($b)=>$b['status']==='Active'),'vehicleId');
        return ['totalBookings'=>count($list),'activeRentals'=>count(array_filter($list,fn($b)=>$b['status']==='Active')),
            'availableVehicles'=>count(array_filter(self::vehicles(),fn($v)=>$v['status']==='Available' && !in_array($v['id'],$active,true))),
            'revenue'=>array_sum(array_map(fn($b)=>(float)get_post_meta($b['id'],'_yp_paid',true),$list))];
    }
    static function routes(){
        $all=['customer','staff','admin'];
        foreach([['auth/login','POST','login',[]],['vehicles','GET','vehicles',[]],['quote','POST','quote',$all],
            ['bookings','GET','bookings',$all],['bookings','POST','create',$all],
            ['inspections','POST','inspect',['staff','admin']],['admin/overview','GET','overview',['admin']]] as [$path,$method,$name,$roles]){
            register_rest_route('yp/v1','/'.$path,['methods'=>$method,'permission_callback'=>fn($r)=>self::allow($r,$roles),
                'callback'=>static function($r)use($name){
                    $handler=[self::class,$name];
                    $value=in_array($name,['create','inspect'],true)?self::locked($r,$handler):$handler($r);
                    if (is_wp_error($value)) return $value;
                    $response=rest_ensure_response($value);
                    $response->header('Cache-Control','private, no-store');
                    return $response;
                }]);
        }
    }
}
add_action('init',fn()=>register_post_type('yp_booking',['public'=>false,'show_ui'=>false,'supports'=>['title','author']]));
add_action('rest_api_init',[YP_Mobile_API::class,'routes']);
