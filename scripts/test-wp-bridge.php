<?php
// CLI-only tests of the MU plugin using a tiny in-memory WordPress double.
if (PHP_SAPI !== 'cli') exit;
define('ABSPATH',__DIR__);
function add_action(...$args){}
function apply_filters($name,$value,...$args){return $value;}
function wp_timezone(){return new DateTimeZone('UTC');}
function get_the_title($id){return 'Fixture';}
function get_the_post_thumbnail_url(...$args){return '';}
function is_ssl(){return true;}
function get_current_user_id(){return 8;}
function wp_get_current_user(){return (object)['roles'=>['customer'],'ID'=>8,'user_email'=>'fixture@example.com','display_name'=>'Fixture'];}
function user_can($user,$cap){return in_array('administrator',$user->roles,true);}
function sanitize_text_field($s){return trim($s);}
function sanitize_textarea_field($s){return trim($s);}
function wp_slash($s){return $s;}
function is_wp_error($v){return $v instanceof WP_Error;}
function absint($v){return abs((int)$v);}
function do_action(...$args){}
function wp_insert_post($post,$errors){return 99;}
function get_post_type($id){return 'yp_booking';}
class WP_Error {function __construct(public $code,public $message,public $data){}}
function get_posts($q){
    if ($q['post_type']==='car-services') return [(object)['ID'=>7]];
    return isset($GLOBALS['meta'][99]['_yp_record']) ? [(object)['ID'=>99]] : [];
}
function get_post_meta($id,$key,$single){return $GLOBALS['meta'][$id][$key]??'';}
function add_post_meta($id,$key,$value){$GLOBALS['meta'][$id][$key]=$value;return 1;}
function update_post_meta($id,$key,$value){return add_post_meta($id,$key,$value);}
function check($value){if(!$value)throw new Exception('Check failed at line '.debug_backtrace()[0]['line']);}
require __DIR__.'/../wp-bridge/yp-mobile-api.php';
$meta=[7=>['_yp_specs'=>['status'=>'Available'],'_yp_daily'=>100,'_yp_weekly'=>540,'_yp_tax_percent'=>10,'_yp_addons_weekly'=>['gps_nav'=>19]]];
$r=['vehicleId'=>'7','pickupDate'=>'2099-01-10','returnDate'=>'2099-01-17','pickupTime'=>'10:00 AM','returnTime'=>'10:00 AM','addOnIds'=>['gps_nav'],'totalAmount'=>614.9,'paymentMethod'=>'card','pickupLocation'=>'Miami','returnLocation'=>'Miami'];
check(YP_Mobile_API::role(wp_get_current_user())==='customer');
check(YP_Mobile_API::role((object)['roles'=>['staff']])==='staff');
check(YP_Mobile_API::role((object)['roles'=>['administrator']])==='admin');
check(YP_Mobile_API::allow(new class {function get_header($name){return ''; }},['admin'])->data['status']===401);
check(YP_Mobile_API::quote($r)->data['status']===503);
$meta[7]['_yp_mobile_inventory']='yes';
check(YP_Mobile_API::quote($r)['totalAmount']===614.9);
$meta[7]['_yp_seasons']=[['from'=>'2099-01-12','to'=>'2099-01-12','daily'=>150]];
check(YP_Mobile_API::quote($r)['baseAmount']==750);
check(YP_Mobile_API::create($r)->data['status']===409);
unset($meta[7]['_yp_seasons']);
check(YP_Mobile_API::create($r)['status']==='Pending');
check(YP_Mobile_API::quote($r)->data['status']===409);
$inspection=['vehicleId'=>'7','bookingId'=>'99','mileage'=>500,'condition'=>'Good','fuelLevel'=>50,'stage'=>'Pickup','notes'=>'','photos'=>[]];
check(YP_Mobile_API::inspect($inspection)->data['status']===409);
$meta[99]['_yp_record']['status']='Confirmed';
check(YP_Mobile_API::inspect($inspection)['id']==='1');
check(YP_Mobile_API::overview()['activeRentals']===1);
$inspection['stage']='Return';
check(YP_Mobile_API::inspect($inspection)['id']==='1');
check(YP_Mobile_API::overview()['activeRentals']===0);
echo "WP fixture checks passed\n";
