pub fn approved_total(items: &[(u64, bool)]) -> Option<u64> {
    items.iter()
        .filter(|item| item.1)
        .map(|item| item.0)
        .try_fold(0_u64, u64::checked_add)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ignores_rejected_items() {
        assert_eq!(approved_total(&[(100, true), (500, false), (40, true)]), Some(140));
    }

    #[test]
    fn checks_limits() {
        assert_eq!(approved_total(&[]), Some(0));
        assert_eq!(approved_total(&[(u64::MAX, true), (1, true)]), None);
    }
}
