use serde_json::Value;
use tauri::State;
use tokio::sync::Mutex;

#[derive(Default)]
pub struct WpSession(Mutex<Option<String>>);

async fn request(
    session: State<'_, WpSession>,
    path: &str,
    post: bool,
    payload: Value,
) -> Result<Value, String> {
    let mut token = session.0.lock().await;
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(25))
        .build()
        .map_err(|_| "Client unavailable")?;
    let url = format!("https://bmf-luxury-ch-342200.hostingersite.com/wp-json/yp/v1/{path}");
    let mut req = if post {
        client.post(url).json(&payload)
    } else {
        client.get(url)
    };
    if path == "auth/login" {
        *token = None;
    }
    if let Some(value) = token.as_ref() {
        req = req.bearer_auth(value);
    }
    let res = req.send().await.map_err(|_| "WordPress unreachable")?;
    let status = res.status();
    let mut data: Value = res.json().await.map_err(|_| "Invalid WordPress response")?;
    if !status.is_success() {
        if status.as_u16() == 401 {
            *token = None;
        }
        return Err(data["message"]
            .as_str()
            .unwrap_or("Request rejected")
            .into());
    }
    if path == "auth/login" {
        *token = Some(
            data["token"]
                .take()
                .as_str()
                .ok_or("Missing session")?
                .into(),
        );
    }
    Ok(data)
}
macro_rules! endpoint {
    ($name:ident,$path:literal,$post:literal) => {
        #[tauri::command]
        pub async fn $name(session: State<'_, WpSession>, payload: Value) -> Result<Value, String> {
            request(session, $path, $post, payload).await
        }
    };
}
endpoint!(wp_login, "auth/login", true);
endpoint!(wp_get_vehicles, "vehicles", false);
endpoint!(wp_get_quote, "quote", true);
endpoint!(wp_get_bookings, "bookings", false);
endpoint!(wp_create_booking, "bookings", true);
endpoint!(wp_submit_inspection, "inspections", true);
endpoint!(wp_admin_overview, "admin/overview", false);
