import Carousel from "../components/Carousel";
import Products from "../components/Products";

function Home() {

  return (
    <div>
      <h1 className="sr-only">Online Shop - Premium E-commerce Experience</h1>
      <Carousel />
      <Products />
    </div>
  );
}

export default Home;