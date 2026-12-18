pub fn normalized_name(name: &str) -> String {
    name.trim().to_lowercase()
}

pub fn scalar_count(text: &str) -> usize {
    text.chars().count()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn trims_and_lowercases() {
        assert_eq!(normalized_name("  Érica  "), "érica");
    }

    #[test]
    fn utf8_is_not_byte_count() {
        assert_eq!("é".len(), 2);
        assert_eq!(scalar_count("é"), 1);
    }
}
