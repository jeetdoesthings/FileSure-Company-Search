declare module '*.csv' {
  const companies: import('./search').Company[]
  export default companies
}
