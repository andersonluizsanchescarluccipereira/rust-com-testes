pub fn balance(cents: &u64) -> u64 {
    *cents
}

pub fn deposit(cents: &mut u64, amount: u64) -> bool {
    if let Some(next) = cents.checked_add(amount) {
        *cents = next;
        true
    } else {
        false
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reads_and_updates() {
        let mut account = 100;
        assert_eq!(balance(&account), 100);
        assert!(deposit(&mut account, 40));
        assert_eq!(account, 140);
    }

    #[test]
    fn overflow_preserves_state() {
        let mut account = u64::MAX;
        assert!(!deposit(&mut account, 1));
        assert_eq!(account, u64::MAX);
    }
}
