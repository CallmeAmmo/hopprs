const foodImages={
  brownie:'/assets/brownie.jpg',
  flatbread:'/assets/flatbread.jpg',
  toast:'/assets/food-toast.jpg',
  cake:'/assets/food-cake.jpg',
  hummus:'/assets/food-hummus.jpg',
  salad:'/assets/food-salad.jpg',
  cookie:'/assets/food-cookie.jpg',
  wings:'/assets/food-wings.jpg',
  fries:'/assets/food-fries.jpg',
  nachos:'/assets/food-nachos.jpg',
  steak:'/assets/food-steak.jpg',
  risotto:'/assets/food-risotto.jpg',
  cheesecake:'/assets/food-cheesecake.jpg',
  pasta:'/assets/food-pasta.jpg',
  sliders:'/assets/food-sliders.jpg',
  pancakes:'/assets/food-pancakes.jpg',
};

export function foodImageForId(id) {
  return foodImages[id]||'';
}
