pub fn shipping_fee(total_cents: u64) -> u64 {
    match total_cents {
        0..=999 => 300,
        1000..=1999 => 100,
        _ => 0,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn boundary_cases() {
        for (total, expected) in [(0, 300), (999, 300), (1000, 100),
                                  (1999, 100), (2000, 0)] {
            assert_eq!(shipping_fee(total), expected);
        }
    }
}
