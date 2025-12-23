import "cheerio";
import { CheerioWebBaseLoader } from "@langchain/community/document_loaders/web/cheerio";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { QdrantVectorStore } from "@langchain/qdrant";
import { config } from "./config.js";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";

async function ingestDocs() {

    console.log("Starting document ingestion ..");

    // Load documents 

    const loader = new CheerioWebBaseLoader(
        "https://docs.langchain.com/oss/javascript/langchain/rag"
    );

    console.log("loading document from website");
    const docs = await loader.load();
    console.log(`Loaded ${docs.length} documents`);

    console.log("splitting documents into chunks")
    const textSplitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000, //how many data/tokens are keep in one chunk
        chunkOverlap: 200,//how much text is shared between two chunks 
    });

    const splitDocs = await textSplitter.splitDocuments(docs);
    console.log(`Split into ${splitDocs.length} chunks`);

    //create embedding
    console.log("creating embedding");

    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: config.embeddings.model
    });

    // Store in Qdrant
    console.log("Storing in Qdrant...");
    await QdrantVectorStore.fromDocuments(
        splitDocs,
        embeddings,
        {
            url: config.qdrant.url,
            apiKey: config.qdrant.apikey,
            collectionName: config.qdrant.collectionName,
        }
    );

    console.log("Ingestion complete!");

}

ingestDocs().catch(console.error);

