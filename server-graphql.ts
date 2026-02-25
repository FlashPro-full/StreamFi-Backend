import express from 'express';
import http from 'http';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { AppDataSource } from './utils/data-source';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { WebSocketServer } from 'ws';
import { useServer } from 'graphql-ws/lib/use/ws';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { startWeb3SocialsRealtime } from './graphql/services/web3-socials.service';

dotenv.config();

const app = express();
const server = http.createServer(app);
const graphqlPort = process.env.GRAPHQL_PORT || 5001;

AppDataSource.initialize().then(async () => {
    console.log("Database connected (GraphQL Server)");

    const schema = makeExecutableSchema({ typeDefs, resolvers });

    const wsServer = new WebSocketServer({
        server: server,
        path: '/graphql',
    });

    const serverCleanup = useServer({ schema }, wsServer);

    const apolloServer = new ApolloServer({
        schema,
        plugins: [
            ApolloServerPluginDrainHttpServer({ httpServer: server }),
            {
                async serverWillStart() {
                    return {
                        async drainServer() {
                            await serverCleanup.dispose();
                        },
                    };
                },
            },
        ],
    });

    await apolloServer.start();

    app.use(
        '/graphql',
        cors(),
        bodyParser.json(),
        expressMiddleware(apolloServer) as any,
    );

    await startWeb3SocialsRealtime();

    server.listen(graphqlPort, () => {
        console.log(`🚀 GraphQL Server running on port ${graphqlPort} (HTTP)`);
        console.log(`🚀 GraphQL endpoint: http://localhost:${graphqlPort}/graphql`);
        console.log(`🚀 Subscriptions: ws://localhost:${graphqlPort}/graphql`);
    });
}).catch((error) => {
    console.error('GraphQL Server Error: ', error);
});

