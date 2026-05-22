const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Product = require("./models/product");

dotenv.config();
const app = express();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'not in the .env file'

console.log("simple0515------> process.env.PORT is:", PORT);

// middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoDb = mongoose.connect(MONGO_URI )
  .then(() => console.log("MongoDB connected ✅"))
  .catch(err => console.error("MongoDB connection error:", err));

app.get("/", (req, res) => {
  res.send("Hello from Render-deployed backend!");
});

// HTTP GET
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    const str1 = "Products fetched successfully";
    console.log("--->>>", str1);
    console.log(products);

    res.json({
      message: str1,
      data: products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch products",
    });
  }
});

app.get("/products/:sku", async (req, res) => {
  try{
    const skuId = req.params.sku;
    console.log('---> skuId=', skuId);
    const sku = await Product.findOne({ sku: skuId});
    // const sku = await mongoDb.products.findOne({ sku: skuId});
    console.log('--->>> sku=', sku);
    if (!sku) {
      return res.status(400).json({error: "product not found"});
    }
    return res.status(200).json(sku);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch a product",
    });
  }
});

// HTTP POST - ADD PRODUCT
// Example: check if the product already exists.
// curl -X POST http://DOMAIN:PORT/add_product -H "Content-Type: application/json" -d '{"name":"ginger", "sku":"sku202","qty":10}'
app.post("/add_product", async (req, res) => {
  try{
    console.log('--->>> req.body=', req.body);
    
    const newProduct = await Product.create(req.body);
    res.status(201).json(newProduct);
  } catch (error) {
      console.error(error);
      res.status(500).json({
      error: "Failed to add a product. Is product already exists?",
    });
  }
});
// HTTP PUT 
app.put("/update_product/:sku", async (req, res) => {
  try{
    const skuId = req.params.sku;
    console.log('---> skuId=', skuId);
    console.log('---> req.body=', req.body);
    const updatedProduct = await Product.findOneAndUpdate(  // Note: use findOneAndUpdate NOT findByIdAndUpdate
      { sku: skuId },   // NOTE: custom query criteria 
      req.body,
      { new: true, // return the updated document
        runValidators: true // enforce schema validation
      });
    if (!updatedProduct){
      return res.status(404).json({
        error: "Product not found.  Cannot be updated",
      });
    }
    res.status(200).json(
      { success: true, data: updatedProduct });
    } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to delete a product. Is product non-exists?",
    });
  }
});
// HTTP DELETE product by SKU 
// curl -X DELETE http://localhost:3000/delete_product/skuID
app.delete("/delete_product/:sku", async (req, res) => {
  try{
    const skuId = req.params.sku;
    console.log('--->>> skuId = ', skuId);
    const deletedProduct = await Product.findOneAndDelete({sku: skuId});
    if (!deletedProduct){
      return res.status(404).json({
        error: "Product not found.  Cannot be deleted",
      });
    }
    res.json({
      message: "Product deleted successfully: ${skuId}",
      deletedProduct,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to delete a product. Is product non-exists?",
    });
  }
});
// start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});