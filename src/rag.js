import { StateGraph, START, END } from "@langchain/langgraph";
import { QdrantVectorStore } from "@langchain/qdrant";
import { config } from "./config.js";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { HuggingFaceInference } from "@langchain/community/llms/hf";
//import { HfInference } from "@huggingface/inference";


const ragState = {
    question: null,
    context: null,
    answer: null,
    retrievedDocs: null
};

const embeddings = new HuggingFaceTransformersEmbeddings({
    model: config.embeddings.model,
});

const float32Embeddings = new Float32Array(embeddings);

const vectorStore = new QdrantVectorStore(embeddings, {
    url: config.qdrant.url,
    apiKey: config.qdrant.apikey,
    collectionName: config.qdrant.collectionName,
});

// Initialize Hugging Face LLM through LangChain
const llm = new HuggingFaceInference({
    model: config.huggingface.models.chat,
    apiKey: config.huggingface.apikey,
    temperature: 0.7,
    maxTokens: 500,
});

//create nodes

//node 1: retrieve
async function retrieve(state) {
    console.log("Retrieve Document");
    const question = state.question;

    const retrievedDocs = await vectorStore.similaritySearch(question, 4);
    console.log(`Found ${retrievedDocs.length} documents`);

    return {
        ...state,
        retrievedDocs: retrievedDocs,
        context: retrievedDocs.map(doc => doc.pageContent).join("\n\n"),
    };
}

//node 2: generate
async function generate(state) {
    console.log("GENERATE ANSWER");
    const { question, context } = state;

    const userMessage = `Context: ${context}\n\nQuestion: ${question}\n\nAnswer the question based on the context above.`;

    const response = await llm.call(userMessage);

    return {
        ...state,
        answer: response,
    };
}

//build the graph
const workflow = new StateGraph({
    channels: ragState,
});

//add nodes
workflow.addNode("retrieve", retrieve);
workflow.addNode("generate", generate);

//add edges
workflow.addEdge(START, "retrieve");
workflow.addEdge("retrieve", "generate");
workflow.addEdge("generate", END);

export const ragGraph = workflow.compile();

export async function queryRag(userQuestion) {
    const result = await ragGraph.invoke({
        question: userQuestion,
    });

    return result;
}
