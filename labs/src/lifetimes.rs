pub fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn returns_input_slice() {
        let label = String::from("rust");
        assert_eq!(longest(&label, "go"), "rust");
    }

    #[test]
    fn ties_choose_first() {
        assert_eq!(longest("ab", "cd"), "ab");
    }
}
