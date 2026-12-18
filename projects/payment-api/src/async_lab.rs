use std::{future::Future, time::Duration};
use tokio::time::{error::Elapsed, timeout};

pub async fn with_budget<T>(
    limit: Duration,
    operation: impl Future<Output = T>,
) -> Result<T, Elapsed> {
    timeout(limit, operation).await
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::future::pending;

    #[tokio::test]
    async fn completes_within_budget() {
        assert_eq!(
            with_budget(Duration::from_secs(1), async { 42 }).await.unwrap(),
            42
        );
    }

    #[tokio::test]
    async fn times_out_pending_operation() {
        assert!(with_budget(Duration::from_millis(1), pending::<()>()).await.is_err());
    }
}
