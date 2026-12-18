pub trait CustomerRepository {
    fn exists(&self, id: &str) -> bool;
}

pub fn can_open_account<R: CustomerRepository>(repo: &R, id: &str) -> bool {
    !id.is_empty() && !repo.exists(id)
}

#[cfg(test)]
mod tests {
    use super::*;

    struct FakeRepo;

    impl CustomerRepository for FakeRepo {
        fn exists(&self, id: &str) -> bool { id == "registered" }
    }

    #[test]
    fn existing_customer_cannot_open() {
        assert!(!can_open_account(&FakeRepo, "registered"));
    }

    #[test]
    fn new_customer_can_open() {
        assert!(can_open_account(&FakeRepo, "new"));
    }
}
