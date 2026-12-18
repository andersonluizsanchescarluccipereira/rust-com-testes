use std::collections::HashMap;

pub fn frequencies<'a>(items: &'a [&'a str]) -> HashMap<&'a str, usize> {
    let mut counts = HashMap::new();
    for &item in items {
        *counts.entry(item).or_insert(0) += 1;
    }
    counts
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn counts_duplicates() {
        let counts = frequencies(&["a", "b", "a"]);
        assert_eq!(counts.get("a"), Some(&2));
        assert_eq!(counts.get("missing"), None);
    }

    #[test]
    fn empty() {
        assert!(frequencies(&[]).is_empty());
    }
}
