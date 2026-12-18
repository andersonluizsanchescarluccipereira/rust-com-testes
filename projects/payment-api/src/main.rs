#[tokio::main]
async fn main() {
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000")
        .await.expect("bind to local address");
    axum::serve(listener, payment_api::app()).await.expect("serve API");
}
