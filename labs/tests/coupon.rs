use rust_engineering_labs::testes_integracao::discounted_price;

#[test]
fn public_contract() {
    assert_eq!(discounted_price(100, 0), Some(100));
    assert_eq!(discounted_price(100, 100), Some(0));
    assert_eq!(discounted_price(u64::MAX, 100), Some(0));
}
