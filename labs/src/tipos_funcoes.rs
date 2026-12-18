pub fn total_cents(a: u64, b: u64) -> Option<u64> {
    a.checked_add(b)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normal_sum() {
        assert_eq!(total_cents(100, 200), Some(300));
    }

    #[test]
    fn overflow_is_explicit() {
        assert_eq!(total_cents(u64::MAX, 1), None);
    }
}
