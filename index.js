const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;
// maddile ware
app.use(cors());
app.use(express.json());
const uri =
  "mongodb+srv://smartDBuser:QlOMz60hDfLOaEkd@cluster-first-server-ap.bcgcgzv.mongodb.net/?appName=Cluster-first-server-app";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    await client.connect();
    const db = client.db("smart_db");
    const productCollection = db.collection("products");
    // bids colluction
    const bidsCollection = db.collection("bids");
    // user
    const userCollection = db.collection("users");
    // api
    // post
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      // email chek
      const email = req.body.email;
      const query = { email: email };
      const exsistingUser = await userCollection.findOne(query);
      if (exsistingUser) {
        res.send({ message: "user already exits......." });
      } else {
        const result = await userCollection.insertOne(newUser);
        res.send(result);
      }
    });
    // post
    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productCollection.insertOne(newProduct);
      res.send(result);
    });
    // deleted
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productCollection.deleteOne(query);
      res.send(result);
    });
    // patch
    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updateProducts = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          name: updateProducts.name,
          price: updateProducts.price,
        },
      };
      const result = await productCollection.updateOne(query, update);
      res.send(result);
    });
    // get

    app.get("/products", async (req, res) => {
      // const projectFiald = {
      //   price_min: 1,
      //   price_max: 1,
      //   description: 1,
      //   image: 1,
      //   title: 1,
      // };
      // const cursor = productCollection
      //   .find()
      //   .sort({ price_min: -1 })
      //   .limit(5)
      //   .skip(3)
      //   .project(projectFiald);
      // akta email ar jonno
      console.log(req.query);
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }

      const cursor = productCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: id };
      const result = await productCollection.findOne(query);
      res.send(result);
    });
    // product ui

    app.get("/latest-products", async (req, res) => {
      const cursor = productCollection.find().sort({ created_at: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    // //bids related api
    app.get("/bids", async (req, res) => {
      // enail chek
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
      }
      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });
    // get
    app.get("/products/bids/:productsId", async (req, res) => {
      const productsId = req.params.productsId;
      const query = { product: productsId };
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });
    // bids post
    app.post("/bids", async (req, res) => {
      const newbids = req.body;
      const result = await bidsCollection.insertOne(newbids);
      res.send(result);
    });

    // bids delete
    app.delete("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollection.deleteOne(query);
      res.send(result);
    });
    //
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

// 111111111111
app.get("/", (req, res) => {
  res.send("Hello Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
