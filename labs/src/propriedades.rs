pub fn normalize(value: i32) -> i32 {
    value.clamp(0, 100)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn output_is_in_range() {
        for value in [i32::MIN, -1, 0, 1, 99, 100, 101, i32::MAX] {
            let result = normalize(value);
            assert!((0..=100).contains(&result));
            assert_eq!(normalize(result), result);
        }
    }

    #[test]
    fn preserves_valid_values() {
        for value in 0..=100 {
            assert_eq!(normalize(value), value);
        }
    }
}
