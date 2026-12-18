pub fn consume(value: String) -> usize {
    value.len()
}

pub fn give_back(value: String) -> String {
    value
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn owned_value_can_be_returned() {
        let name = String::from("Rust");
        let recovered = give_back(name);
        assert_eq!(consume(recovered), 4);
    }

    #[test]
    fn integer_is_copy() {
        let n = 10;
        let another = n;
        assert_eq!(n + another, 20);
    }
}
