Write your answers on paper and tag each one sure or guess. Don't read on until you're done; you'll check them as you go.

Q1: You send a model the same question twice with identical settings. Will you always get the same answer? Why or why not?
A1: LLMs are non-deterministic systems and they always generate next token based on probabilities which can make the same model with same input and configs generate different sequence of tokens. So, if we are sending the same question to the model with exact same settings and everything the results could still vary. So, they might or might not give the same results.  


Q2: A support agent tells a customer “Your refund has been issued.” List every way that sentence could be false even though the agent said it.
A2: It is possible that the customer is not eligible for the refund because of the time period for asking the refund have passed. Or maybe, the policy doesn't allow refund at all or on those products only. Or it could be that the information doesn't quality for the refund. Or, there just isn't a product to refund for and the customer might just be mimicking that there was a product for which they need a refund and the amount it also not confirmed and the agent could initiate the refund. 


Q3: An agent has to make 10 decisions in a row, and each one is right 95% of the time. Roughly how often is the whole run right?
A3: the whole run is right about ninteen times in every 20 decisions taken and wrong only once. 

- There are the initial predictions for the chapter 1. 


----------------------------------------

(Use this and create a list of evaluators)

What all can we evaluate:
1. During invocation, we check the config info being passed to the model is correct. The system prompts and tool versions are recorded in the trace for analysis. 
2. During understanding, we check the intent and key details 
3. During planning, does the plan covers the right steps in the safe order. And do the agent follow. 
4. During tool choice, Tool name and each argument against what was expected
5. During execution (first round), checking if the tool completed successfully and does the model use the results of the tool as expected.
6. During second round, if right policy passage being used, it the retrieval relevent one, is it being used to generate the output.
7. During reflection, Is each conclusion supported by an observation in the trace?
8. While acting upon a certain decision (e.g. processing a refund request), is the action about to happen the correct one as intended and is the action even eligible.


Because an agent…	…evaluation must	
samples its output, so runs differ	run each task several times and report rates with uncertainty	
takes many steps, and any can fail	check steps as well as the end result; expect errors to compound	
can succeed by many routes	grade outcomes and properties of the path, not one fixed path	
gives open-ended answers	use rubrics, model judges and people where exact matching fails	
changes things in the world	check the world's state, not the agent's description of it	
depends entirely on its context	record exactly what it saw at each step	
reads untrusted content and can act	test for injected instructions and unsafe actions
costs tokens and time each step	report quality together with cost and latency




----------------------------------------
----------------------------------------