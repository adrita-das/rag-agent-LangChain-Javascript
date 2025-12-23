import readline from 'readline';
import { queryRag } from "./rag.js";

async function main() {

       const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
            
    });

    console.log("RAG System is ready! Type 'exit' to quit.\n");

    const askQues =() =>{

        rl.question('Ask a question' ,async (question) =>{
            if(question.toLowerCase() ==='exit'){
                console.log("Bye!");
                rl.close();
                return;
            }

            try{

                const result = await queryRag(question);

                console.log("\n---RESULT---");
                console.log("ANSWER:" , result.answer);
                console.log("Retrieved docs:" , result.retrievedDocs.length);
                console.log("");
                
            }

            catch (error){
                console.log("Error:" ,error.message);
            }
            askQues();

        });

    };

    askQues();    
}

main().catch(console.error);