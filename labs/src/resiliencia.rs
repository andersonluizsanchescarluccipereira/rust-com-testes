#[derive(Debug, PartialEq, Eq)]
pub enum Error { Transient, Permanent }

pub fn retry<T>(attempts: usize, mut action: impl FnMut() -> Result<T, Error>) -> Result<T, Error> {
    for _ in 0..attempts {
        match action() {
            Ok(value) => return Ok(value),
            Err(Error::Permanent) => return Err(Error::Permanent),
            Err(Error::Transient) => {}
        }
    }
    Err(Error::Transient)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn recovers_transient_failure() {
        let mut calls = 0;
        let result = retry(3, || {
            calls += 1;
            if calls == 1 { Err(Error::Transient) } else { Ok(42) }
        });
        assert_eq!(result, Ok(42));
        assert_eq!(calls, 2);
    }

    #[test]
    fn permanent_failure_stops() {
        let mut calls = 0;
        let result: Result<(), Error> = retry(3, || {
            calls += 1;
            Err(Error::Permanent)
        });
        assert_eq!(result, Err(Error::Permanent));
        assert_eq!(calls, 1);
    }
}
