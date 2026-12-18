pub fn expensive_copy(input: &[u64]) -> Vec<u64> {
    input.to_vec()
}

pub fn borrowed_view(input: &[u64]) -> &[u64] {
    input
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn both_deliver_same_read_result() {
        let input = [1, 2, 3];
        assert_eq!(expensive_copy(&input).as_slice(), borrowed_view(&input));
    }
}
