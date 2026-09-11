export function payment({price,down,rate,years}) {
  if ([price,down,rate,years].some(v=>v===''||v===null||v===undefined)) throw Error('Complete every field.');
  const [p,d,r,y]=[price,down,rate,years].map(Number);
  if (![p,d,r,y].every(Number.isFinite)||p<=0||d<0||d>=p||r<0||r>30||y<1||y>40) throw Error('Check the amount, down payment, annual interest rate and term.');
  const n=y*12,i=r/1200;
  return i===0?(p-d)/n:(p-d)*i/-Math.expm1(-n*Math.log1p(i));
}
