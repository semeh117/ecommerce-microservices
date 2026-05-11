const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const restRoutes = require('./routes/rest');

const PORT = 3000;

async function main() {
  const app = express();
  const apolloServer = new ApolloServer({ typeDefs, resolvers ,introspection :true});
    await apolloServer.start();
    apolloServer.applyMiddleware({ app, path: '/graphql' });
    // REST routes
    app.use('/api', express.json(), restRoutes);

    //health check
    app.get('/health', (req, res) => res.json({ status: 'ok' }));


  app.listen(PORT, () => {
    console.log(`✅ API Gateway running on http://localhost:${PORT}`);
    console.log(`📡 REST    → http://localhost:${PORT}/api`);
    console.log(`🔷 GraphQL → http://localhost:${PORT}/graphql`);
  });
}

main().catch(console.error);