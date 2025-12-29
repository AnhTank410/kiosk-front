export const environment = {
  production: true,
  kioskUrl: '',// sẽ được gán với window.location.hostname trong quá trình runtime, code trong main.ts
  // nếu gán trực tiếp ở đây thì nó sẽ gán với window.location.hostname trong lúc build
  kioskAPI: 'http://14.241.38.140:11248',

};
