/// Desconta uma porcentagem inteira, arredondando para baixo o desconto.
pub fn discounted_price(cents: u64, percentage: u8) -> Option<u64> {
    if percentage > 100 { return None; }
    let discount = (u128::from(cents) * u128::from(percentage)) / 100;
    Some(cents - discount as u64)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rounds_discount_down() {
        assert_eq!(discounted_price(99, 10), Some(90));
    }

    #[test]
    fn rejects_invalid_percent() {
        assert_eq!(discounted_price(100, 101), None);
    }
}
