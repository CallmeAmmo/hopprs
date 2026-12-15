import { Beer, TrendingUp } from 'lucide-react';
import { foodImageForId } from '../data/food-images.js';

export default function RestaurantMenu({
  catalog, specials, category, setCategory, quantity, adjust, subtotal, count, checkout, values, menuAction
}) {
  const drinks = catalog.filter(item => ['Drinks','Beer','Coffee'].includes(item.category));
  const dishes = catalog.filter(item => !['Drinks','Beer','Coffee','Featured'].includes(item.category));
  const categories = ['All','Drinks',...new Set(dishes.map(item => item.category))];
  const selected = categories.includes(category) ? category : 'All';
  const visible = [...specials, ...dishes];
  // Featured items also appear in the dedicated specials / table sections above.
  // Keep them in the complete food list so guests can browse the whole menu in one place.
  const foodMenuItems = [...dishes, ...specials];
  const trending = (values.trendingItemIds || []).map(id => visible.find(item => item.id === id)).filter(Boolean).slice(0,2);
  const picks = trending.length ? trending : specials;

  function stepper(item) {
    const amount = quantity(item.id);
    return <div className="menu-stepper">
      {amount > 0 && <>
        <button aria-label={'Remove one ' + item.name} onClick={() => adjust(item, -1)}>−</button>
        <span>{amount}</span>
      </>}
      <button aria-label={'Add one ' + item.name} disabled={amount >= 20} onClick={() => adjust(item, 1)}>
        {amount ? '+' : 'Add +'}
      </button>
    </div>;
  }

  function dishRows(items) {
    return items.map(item => <article className="dish-row" key={item.id}>
      {(item.image||foodImageForId(item.id))&&<img className="dish-image" src={item.image||foodImageForId(item.id)} alt={item.name} loading="lazy"/>}<div className="dish-copy"><h3>{item.name}</h3><p>{item.desc}</p><b>{typeof item.price === 'number' ? '₹'+item.price : item.price || '₹'+item.amount}</b></div>
      {item.orderable !== false && item.amount > 0 && stepper(item)}
    </article>);
  }

  if (values.menuMode !== 'native') return <section className="restaurant-menu">
    <h1>Menu</h1>
    {picks.length>0&&<section className="specials"><h2><TrendingUp size={20}/>Today’s specials</h2><div className="specials-list">{picks.map(item=><article key={item.id}>{(item.image||foodImageForId(item.id))&&<img src={item.image||foodImageForId(item.id)} alt={item.name}/>}<div><h3>{item.name}</h3><span>{typeof item.price==='number'?'₹'+item.price:item.price}</span></div></article>)}</div></section>}
    {menuAction||<p>Ask your server for today’s menu.</p>}
  </section>;

  return <section className="restaurant-menu">
    <header><h1>Menu</h1></header>
    {picks.length > 0 && selected === 'All' && <section className="specials">
      <h2><TrendingUp size={20}/> {trending.length ? 'Trending today' : 'Today’s specials'}</h2>
      <div className="specials-list">{picks.map(item => <article key={item.id}>
        {(item.image||foodImageForId(item.id))&&<img src={item.image||foodImageForId(item.id)} alt={item.name}/>}
        <div><h3>{item.name}</h3><span>{typeof item.price === 'number' ? '₹'+item.price : item.price}</span></div>
        {item.amount > 0&&item.orderable!==false&&stepper(item)}
      </article>)}</div>
    </section>}
    <nav className="menu-categories" aria-label="Menu categories">
      {categories.map(name => <button aria-pressed={name === selected} key={name} onClick={() => setCategory(name)}>{name}</button>)}
    </nav>
    {selected !== 'Drinks' && <section><h2>{selected === 'All' ? 'Food menu' : selected}</h2>
      {dishRows(foodMenuItems.filter(item => selected === 'All' || item.category === selected))}
    </section>}
    {['All','Drinks'].includes(selected) && <section className="beer-list">
      <h2><Beer size={21} aria-hidden="true"/> Drinks</h2>
      {dishRows([...drinks.filter(item=>item.category==='Beer'), ...drinks.filter(item=>item.category!=='Beer')])}
    </section>}
    {count > 0 && <button className="guest-primary" onClick={checkout}>
      Review cart · {count} {count === 1 ? 'item' : 'items'} · ₹{subtotal}
    </button>}
  </section>;
}
