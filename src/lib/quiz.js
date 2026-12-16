// Recomendação do quiz "Monte seu setup". Regras em validação com a Apex.
export function recommend({ species, env, hand }, products) {
  const reels = products.filter((p) => p.category === 'carretilhas');
  const sameHand = reels.filter((p) => p.hand === hand);
  const pool = sameHand.length ? sameHand : reels;
  return pool
    .map((product) => {
      const envHit = product.tags.env.includes(env);
      const spHit = product.tags.species.includes(species);
      return { product, score: (envHit ? 2 : 0) + (spHit ? 1 : 0), exact: envHit && spHit };
    })
    .sort((a, b) => b.product.inStock - a.product.inStock || b.score - a.score || b.product.price - a.product.price)
    .slice(0, 3);
}
