use std::rc::Rc;

pub fn shared_config() -> (Rc<String>, Rc<String>) {
    let config = Rc::new(String::from("production"));
    let second = Rc::clone(&config);
    (config, second)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn same_allocation() {
        let (a, b) = shared_config();
        assert!(Rc::ptr_eq(&a, &b));
        assert_eq!(Rc::strong_count(&a), 2);
        drop(b);
        assert_eq!(Rc::strong_count(&a), 1);
    }
}
