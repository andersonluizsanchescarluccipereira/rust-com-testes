pub fn greet(name: &str) -> String {
    format!("Olá, {name}!")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn greets_person() {
        assert_eq!(greet("Malu"), "Olá, Malu!");
    }
}
