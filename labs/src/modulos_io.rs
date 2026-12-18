use std::io::{self, BufRead};

pub fn nonempty_lines(input: impl BufRead) -> io::Result<Vec<String>> {
    let mut found = Vec::new();
    for line in input.lines() {
        let line = line?;
        if !line.trim().is_empty() {
            found.push(line.trim().to_owned());
        }
    }
    Ok(found)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Cursor;

    #[test]
    fn ignores_blank_lines() {
        let input = Cursor::new(" a\n\n b \n");
        assert_eq!(nonempty_lines(input).unwrap(), vec!["a", "b"]);
    }

    #[test]
    fn empty_input() {
        assert!(nonempty_lines(Cursor::new("")).unwrap().is_empty());
    }
}
