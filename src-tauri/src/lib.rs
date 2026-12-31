mod wp_api;
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(wp_api::WpSession::default())
        .invoke_handler(tauri::generate_handler![
            wp_api::wp_login,
            wp_api::wp_get_vehicles,
            wp_api::wp_get_quote,
            wp_api::wp_get_bookings,
            wp_api::wp_create_booking,
            wp_api::wp_submit_inspection,
            wp_api::wp_admin_overview
        ])
        .run(tauri::generate_context!())
        .expect("error while running YP Auto Rental");
}
