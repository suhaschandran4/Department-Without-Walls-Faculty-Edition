/* Seminar in a Box: the three-year academic calendar and its kits.
   Papers follow the NMC MD Psychiatry titles: I Basic sciences as related to psychiatry; II Clinical psychiatry;
   III Psychiatric theory and psychiatric specialties; IV Neurology and general medicine as related to psychiatry.
   Universities group topics differently. Texts are the latest editions. */
(function () {
  var S = [];
  function s(m, p, n, t, o, r, q, v, e) { S.push({ id: 's' + (S.length + 1), m: m, p: p, nmc: n, t: t, o: o, r: r, q: q, v: v, e: e }); }

  /* ---------- Semester 1: clinical foundations (months 1 to 6) ---------- */
  s(1, "II", [12], "The psychiatric interview and case record",
    ["Take a history that covers complaints, course, personal and family history and premorbid personality", "Judge the reliability and adequacy of each informant", "Record a case in the format your university examines"],
    "Sims' Symptoms in the Mind; K&S CTP (psychiatric interview); Manjunatha N. Indian J Psychiatry 2019;61:644-8",
    ["How do you take a history from a patient who is mute or will not engage?", "What do you do when the patient and the informant disagree?", "Which parts of the case record are most often skipped, and what is lost?"],
    ["How do you assess the reliability and adequacy of an informant?", "What is premorbid personality and how do you elicit it?"],
    "Describe the components of a psychiatric case history and the purpose of each.");
  s(1, "II", [12], "Mental status examination I: appearance, behaviour, speech, mood and affect",
    ["Describe appearance, behaviour, psychomotor activity and speech in exact terms", "Separate mood from affect and describe range, reactivity and congruence", "Record rapport and behaviour without judgement words"],
    "Fish's Clinical Psychopathology; Sims' Symptoms in the Mind; K&S CTP (mental status examination)",
    ["When is a word like 'unkempt' a finding and when is it a judgement?", "How do you record mood in a patient who cannot name feelings?", "What are the commonest errors in describing affect?"],
    ["Distinguish mood from affect.", "What are blunted, flat and inappropriate affect?"],
    "Write short notes on: (a) psychomotor retardation (b) affective flattening.");
  s(1, "II", [12], "Mental status examination II: thought, perception, cognition and insight",
    ["Examine the form, stream, content and possession of thought", "Test cognitive functions at the bedside and know the limits of each test", "Grade insight and judgement and record the evidence for the grade"],
    "Fish's Clinical Psychopathology; Sims' Symptoms in the Mind; Lishman's Organic Psychiatry (bedside cognitive testing)",
    ["How would you test abstraction in a patient with little schooling?", "What does a normal MMSE score not rule out?", "How does the grade of insight change management?"],
    ["What are the grades of insight?", "How do you test recent memory at the bedside?"],
    "Describe the assessment of cognitive functions in the mental status examination.");
  s(2, "I", [12], "Descriptive psychopathology I: disorders of perception",
    ["Define and distinguish illusions, hallucinations and pseudohallucinations", "Describe the special forms of hallucination and their diagnostic weight", "Know the organic and cultural contexts of perceptual change"],
    "Fish's Clinical Psychopathology; Sims' Symptoms in the Mind",
    ["How do you separate a pseudohallucination from a hallucination in a real interview?", "What do visual hallucinations suggest in an older adult?", "How do culturally sanctioned experiences differ from hallucinations?"],
    ["Define a hallucination and state its characteristics.", "What are functional and reflex hallucinations?"],
    "Classify disorders of perception. Discuss how hallucinations differ from pseudohallucinations.");
  s(2, "I", [12], "Descriptive psychopathology II: delusions and formal thought disorder",
    ["Define a delusion and separate primary from secondary delusions", "Describe delusional content and its diagnostic links", "Describe formal thought disorder, including Schneider's and Andreasen's descriptions"],
    "Fish's Clinical Psychopathology; Sims' Symptoms in the Mind; Jaspers K. General Psychopathology (selected chapters)",
    ["When does a belief shared by a community become a delusion?", "How confident should you be before calling a delusion primary?", "Which features of thought disorder carry the most diagnostic weight?"],
    ["What are the characteristics of a delusion?", "What is a delusional perception?"],
    "Discuss the classification of delusions. Add a note on primary delusional experiences.");
  s(2, "II", [7], "Classification in psychiatry: ICD-10, ICD-11 and DSM-5-TR",
    ["Explain why we classify, and the difference between reliability and validity", "Compare the structure of ICD-11 and DSM-5-TR and the main changes from ICD-10", "Apply diagnostic requirements to a real case"],
    "WHO ICD-11 CDDR (2024); DSM-5-TR (2022); K&S CTP (classification); New Oxford Textbook of Psychiatry",
    ["Why did ICD-11 drop the subtypes of schizophrenia?", "How does ICD-11 change acute and transient psychotic disorder, and does it fit what we see in India?", "Should classification use categories, dimensions or both?"],
    ["How do ICD-11 and DSM-5-TR differ in their approach to personality disorder?", "What is the hierarchical principle in classification?"],
    "Compare ICD-11 and DSM-5-TR. What are the main changes in ICD-11 compared with ICD-10?");
  s(3, "II", [20], "Psychiatric emergencies: the agitated or violent patient",
    ["Assess and de-escalate agitation safely", "Choose rapid tranquillisation with attention to physical risk", "Document restraint as section 97 of the Mental Healthcare Act requires"],
    "Maudsley Prescribing Guidelines (acute behavioural disturbance); NICE NG10 (violence and aggression); MHCA 2017 section 97; IPS CPGs on psychiatric emergencies",
    ["What can a resident do before reaching for medication?", "Which medical causes of agitation must be ruled out first?", "What does the Act require when a patient is restrained?"],
    ["What are the steps of rapid tranquillisation?", "What are the physical risks of intramuscular sedation?"],
    "Discuss the assessment and management of an acutely agitated patient in the emergency department.");
  s(3, "II", [50], "Suicide: assessment, risk formulation and management",
    ["Take a suicide history covering intent, plan, lethality and protective factors", "Write a risk formulation rather than a risk score", "Plan safety, observation and follow-up, and know the legal position in India"],
    "NICE NG225 (self-harm); K&S CTP (suicide); MHCA 2017 section 115",
    ["Why do risk scales predict poorly for an individual patient?", "How does section 115 change what happens after a suicide attempt in India?", "How do you talk to a family after an attempt?"],
    ["What are the risk factors for suicide?", "What does section 115 of the Mental Healthcare Act say?"],
    "Discuss the assessment and management of a patient who has attempted suicide.");
  s(3, "II", [40], "Schizophrenia I: clinical features, diagnosis and course",
    ["Describe positive, negative, cognitive and disorganisation symptoms", "Apply ICD-11 and DSM-5-TR criteria and note where they differ", "Summarise course and outcome, including Indian outcome studies"],
    "K&S CTP; New Oxford Textbook of Psychiatry; Thara R. Can J Psychiatry 2004;49:564-9 (Madras Longitudinal Study)",
    ["Why have outcomes in India often been reported as better, and is that still true?", "How do you separate negative symptoms from depression and drug effects?", "What predicts outcome in an individual patient?"],
    ["What are Schneider's first-rank symptoms?", "What are the good prognostic factors in schizophrenia?"],
    "Discuss the clinical features and course of schizophrenia. Add a note on prognostic factors.");
  s(4, "II", [40], "Schizophrenia II: management, including clozapine",
    ["Plan acute, continuation and maintenance treatment", "Define treatment resistance and start clozapine safely", "Build in family psychoeducation and rehabilitation"],
    "IPS CPG for schizophrenia; Maudsley Prescribing Guidelines; NICE CG178; Kane J, et al. Arch Gen Psychiatry 1988;45:789-96",
    ["Why is clozapine started so late in many services?", "How long should antipsychotics continue after a first episode?", "What part do families play in preventing relapse?"],
    ["What is treatment-resistant schizophrenia?", "What monitoring does clozapine need?"],
    "Discuss the management of treatment-resistant schizophrenia.");
  s(4, "II", [39], "Antipsychotics: pharmacology and adverse effects",
    ["Explain the receptor profiles of first- and second-generation antipsychotics", "Recognise and manage extrapyramidal, metabolic, cardiac and endocrine effects", "Use long-acting injectables well"],
    "Stahl's Essential Psychopharmacology; Maudsley Prescribing Guidelines; Huhn M, et al. Lancet 2019;394:939-51",
    ["Is the split into first and second generation still useful?", "How should metabolic monitoring work in a busy OPD?", "When would you choose a long-acting injectable?"],
    ["What is neuroleptic malignant syndrome?", "Why do some antipsychotics raise prolactin?"],
    "Classify antipsychotic drugs. Discuss their adverse effects and management.");
  s(4, "II", [30], "Depressive disorders: diagnosis and assessment",
    ["Diagnose depressive episodes and recurrent depressive disorder", "Separate depression from grief, adjustment disorder, bipolar depression and medical causes", "Use rating scales sensibly"],
    "K&S CTP; New Oxford Textbook of Psychiatry; IPS CPG for depression; National Mental Health Survey of India 2015-16",
    ["How does depression present in Indian primary care?", "How do you tell bipolar from unipolar depression at the first episode?", "When does grief become a depressive episode?"],
    ["What are the somatic symptoms of depression?", "What is the Hamilton Depression Rating Scale used for, and what are its limits?"],
    "Discuss the clinical features and differential diagnosis of depression.");
  s(5, "II", [39], "Antidepressants: pharmacology, choice and switching",
    ["Explain how the main antidepressant classes work", "Choose an antidepressant by efficacy, tolerability, interactions and cost", "Plan switching, augmentation and stopping"],
    "Stahl's Essential Psychopharmacology; Maudsley Prescribing Guidelines; Cipriani A, et al. Lancet 2018;391:1357-66",
    ["What does the 2018 network meta-analysis change, if anything, in an Indian OPD?", "How long should treatment continue after remission?", "How do you manage discontinuation symptoms?"],
    ["What is serotonin syndrome?", "How does mirtazapine work?"],
    "Classify antidepressants. Discuss the management of a patient who does not respond to the first antidepressant.");
  s(5, "II", [30], "Bipolar disorder: mania and its management",
    ["Diagnose manic, hypomanic and mixed episodes", "Manage acute mania, including in pregnancy and in older adults", "Plan maintenance treatment and psychoeducation"],
    "IPS CPG for bipolar disorder; Yatham LN, et al. Bipolar Disord 2018;20:97-170 (CANMAT and ISBD); Maudsley Prescribing Guidelines",
    ["A woman with bipolar disorder who may become pregnant needs a mood stabiliser. What do you need to know, and whom do you ask, before you say anything?", "What drives non-adherence in bipolar disorder?", "When do you use ECT in mania?"],
    ["What are mixed features?", "What is rapid cycling?"],
    "Discuss the management of acute mania.");
  s(5, "II", [39], "Mood stabilisers: lithium, valproate, carbamazepine and lamotrigine",
    ["Describe the pharmacology and monitoring of each mood stabiliser", "Recognise and manage lithium toxicity", "Know the risks in pregnancy and what to tell patients"],
    "Maudsley Prescribing Guidelines; Stahl's Essential Psychopharmacology; Geddes JR, et al. Lancet 2010;375:385-95 (BALANCE)",
    ["Why is lithium under-used?", "What do you tell a woman on valproate who is planning a pregnancy?", "How do you monitor lithium where laboratory access is poor?"],
    ["What are the signs of lithium toxicity?", "What serum lithium levels do you aim for, and when is blood drawn?"],
    "Discuss lithium: pharmacology, indications, adverse effects and monitoring.");
  s(6, "II", [49], "Alcohol use disorders: withdrawal, delirium tremens and Wernicke's encephalopathy",
    ["Assess alcohol use and dependence clinically, monitor how severe withdrawal is with the CIWA-Ar, and say when that scale cannot be relied on (delirium, or a person who cannot answer)", "Manage uncomplicated and complicated withdrawal", "Recognise and treat Wernicke's encephalopathy early"],
    "IPS CPGs on alcohol use disorders; Lowinson and Ruiz's Substance Abuse; NICE CG115; Maudsley Prescribing Guidelines",
    ["What must not wait in hypoglycaemia, and why does thiamine matter here?", "How do you choose a benzodiazepine regimen for a patient with liver disease?", "Which relapse prevention medicines are available and affordable here?"],
    ["What is the classical triad of Wernicke's encephalopathy?", "What is the CIWA-Ar?"],
    "Discuss the management of alcohol withdrawal syndrome.");
  s(6, "III", [24], "The Mental Healthcare Act, 2017: what every resident needs on day one",
    ["Describe the rights-based framework of the Act and its definition of mental illness", "Apply capacity assessment, independent and supported admission, and the nominated representative", "Know advance directives, the Mental Health Review Board and section 115"],
    "Mental Healthcare Act, 2017 (bare act); review articles on the Act in the Indian Journal of Psychiatry",
    ["How do you assess capacity under the Act in a busy ward?", "What happens when a family wants admission but the patient has capacity and refuses?", "What did section 95 change for ECT?"],
    ["What is a supported admission?", "What is an advance directive under the Act?"],
    "Discuss the salient features of the Mental Healthcare Act, 2017.");
  s(6, "II", [19], "Electroconvulsive therapy: indications, procedure and consent",
    ["State the indications and relative contraindications for ECT", "Describe modified ECT, electrode placement, dosing and monitoring", "Apply the Mental Healthcare Act, including section 95"],
    "K&S CTP (brain stimulation); UK ECT Review Group. Lancet 2003;361:799-808; IPS CPGs on ECT; MHCA 2017 section 95",
    ["How do you explain ECT to a frightened family?", "When is ECT the first choice?", "What does section 95 mean for ECT in adolescents?"],
    ["What are the cognitive side effects of ECT?", "How do you judge whether a seizure is adequate?"],
    "Discuss the indications, contraindications and procedure of electroconvulsive therapy.");

  /* ---------- Semester 2: disorders and foundations (months 7 to 12) ---------- */
  s(7, "II", [11], "Anxiety disorders: panic disorder, agoraphobia and generalised anxiety disorder",
    ["Diagnose panic disorder, agoraphobia and generalised anxiety disorder, and rule out medical causes", "Explain the cognitive model of panic", "Plan SSRI and CBT-based treatment"],
    "New Oxford Textbook of Psychiatry; NICE CG113; K&S CTP",
    ["How do patients with panic present to cardiology and emergency departments?", "Why avoid long-term benzodiazepines?", "How can CBT for panic fit a short OPD slot?"],
    ["What is the cognitive model of panic?", "Which medical conditions mimic panic attacks?"],
    "Discuss the aetiology and management of panic disorder.");
  s(7, "II", [11], "Phobic disorders and social anxiety disorder",
    ["Describe specific phobias and social anxiety disorder", "Explain conditioning theories of fear", "Plan exposure-based treatment"],
    "New Oxford Textbook of Psychiatry; K&S CTP",
    ["Why is social anxiety missed in college students?", "How do you build a graded exposure hierarchy?", "When are medicines needed?"],
    ["What is the two-factor theory of fear?", "What is systematic desensitisation?"],
    "Write short notes on: (a) social anxiety disorder (b) systematic desensitisation.");
  s(7, "II", [11], "Obsessive-compulsive and related disorders",
    ["Diagnose OCD and related disorders and assess insight", "Describe the neurobiological and cognitive-behavioural models", "Plan SSRIs, exposure and response prevention, and options when they fail"],
    "IPS CPG for OCD; NICE CG31; K&S CTP",
    ["How does religious content of obsessions affect assessment?", "What counts as an adequate SSRI trial in OCD?", "When would you refer for neuromodulation?"],
    ["What is exposure and response prevention?", "What is the place of clomipramine in OCD?"],
    "Discuss the management of obsessive-compulsive disorder, including treatment-resistant OCD.");
  s(8, "II", [10, 47], "Trauma and stress-related disorders: PTSD, acute stress and adjustment disorder",
    ["Diagnose PTSD, complex PTSD, acute stress reaction and adjustment disorder", "Know the evidence for trauma-focused psychological therapies", "Plan care after disasters and violence"],
    "WHO ICD-11 CDDR; NICE NG116; New Oxford Textbook of Psychiatry",
    ["Why did ICD-11 add complex PTSD?", "Why is single-session debriefing not recommended?", "How do you ask about trauma safely in a crowded OPD?"],
    ["What are the core symptoms of PTSD?", "What is EMDR?"],
    "Discuss the clinical features and management of post-traumatic stress disorder.");
  s(8, "II", [17], "Dissociative and conversion disorders",
    ["Describe dissociative amnesia, trance and possession states, and dissociative neurological symptom disorder", "Separate functional seizures from epilepsy", "Explain the diagnosis in a way the family accepts"],
    "Fish's Clinical Psychopathology; Lishman's Organic Psychiatry; WHO ICD-11 CDDR",
    ["How do you explain a functional diagnosis without saying 'it is all in the mind'?", "Which features separate functional seizures from epilepsy?", "What part does culture play in possession states?"],
    ["What is la belle indifference, and how useful is it?", "What is video-EEG used for?"],
    "Discuss the clinical features and management of dissociative disorders.");
  s(8, "II", [45], "Somatic symptom and related disorders",
    ["Assess medically unexplained symptoms without over-investigating", "Compare ICD-11 bodily distress disorder with DSM-5-TR somatic symptom disorder", "Plan treatment in primary care and liaison settings"],
    "WHO ICD-11 CDDR; DSM-5-TR; New Oxford Textbook of Psychiatry",
    ["How do you work with a physician who keeps ordering tests?", "Is Dhat syndrome a culture-bound syndrome or a cultural idiom of distress?", "How do you set goals with a patient with chronic bodily distress?"],
    ["What is bodily distress disorder?", "Where does ICD-11 place hypochondriasis?"],
    "Write short notes on: (a) bodily distress disorder (b) Dhat syndrome.");
  s(9, "IV", [32], "Delirium",
    ["Recognise hyperactive, hypoactive and mixed delirium and their causes", "Assess with structured tools such as the Confusion Assessment Method", "Treat the cause and the environment first, with careful use of medication"],
    "Lishman's Organic Psychiatry; NICE CG103; IPS CPGs on delirium",
    ["Why is hypoactive delirium missed on medical wards?", "Which non-drug measures prevent delirium?", "When are antipsychotics justified?"],
    ["What is the Confusion Assessment Method?", "What are the risk factors for delirium?"],
    "Discuss the aetiology, clinical features and management of delirium.");
  s(9, "IV", [32, 53], "Dementia: types, assessment and management",
    ["Differentiate Alzheimer's, vascular, Lewy body and frontotemporal dementia", "Assess cognition and function, and look for reversible causes", "Manage cognition, behaviour and caregiver burden"],
    "Lishman's Organic Psychiatry; NICE NG97; Livingston G, et al. Lancet 2024;404:572-628; IPS CPGs for geriatric psychiatry",
    ["How do literacy and language affect cognitive testing here?", "Which modifiable risk factors does the 2024 Lancet Commission list?", "How do you support a family caring at home?"],
    ["What are the reversible causes of dementia?", "What are the core features of dementia with Lewy bodies?"],
    "Discuss the differential diagnosis of dementia.");
  s(9, "I", [1], "Functional and behavioural neuroanatomy",
    ["Describe the frontal, temporal and parietal lobes and their syndromes", "Trace the limbic system and circuits for emotion and memory", "Link neuroanatomy to psychiatric symptoms"],
    "Lishman's Organic Psychiatry; K&S CTP (neural sciences)",
    ["How would a frontal lobe syndrome present in the OPD?", "Which circuits are implicated in OCD?", "What does the Papez circuit explain, and what does it not?"],
    ["What are the features of a frontal lobe syndrome?", "What is the Papez circuit?"],
    "Discuss the functional anatomy of the frontal lobes and its relevance to psychiatry.");
  s(10, "I", [2], "Neurotransmitters and neurochemistry",
    ["Describe the synthesis, receptors and pathways of dopamine, serotonin, noradrenaline, GABA and glutamate", "Link pathways to symptoms and drug effects", "Weigh the evidence for neurochemical hypotheses"],
    "Stahl's Essential Psychopharmacology; K&S CTP (neural sciences)",
    ["What does the dopamine hypothesis explain, and what does it not?", "How has the glutamate hypothesis changed drug research?", "Why has the serotonin hypothesis of depression lost ground?"],
    ["Name the four dopamine pathways and their functions.", "Which drugs act on NMDA receptors?"],
    "Discuss the dopamine hypothesis of schizophrenia.");
  s(10, "I", [3], "Neuroimaging in psychiatry",
    ["Describe CT, MRI, functional MRI, PET and SPECT", "Know when imaging is indicated in psychiatric practice", "Summarise key imaging findings in schizophrenia and mood disorders"],
    "Lishman's Organic Psychiatry; K&S CTP",
    ["When should a first episode of psychosis be scanned?", "Why have imaging findings not become diagnostic tests?", "What does your district hospital have, and how would you use it?"],
    ["How does structural imaging differ from functional imaging?", "What imaging findings are reported in schizophrenia?"],
    "Write short notes on: (a) functional MRI (b) PET in psychiatry.");
  s(10, "I", [4], "EEG, evoked potentials and polysomnography",
    ["Describe EEG rhythms and common abnormalities", "Know the uses of EEG in psychiatry, including delirium and seizures", "Describe the stages of sleep on polysomnography"],
    "Lishman's Organic Psychiatry; K&S CTP",
    ["When is an EEG useful in a psychiatric patient?", "How do psychotropic drugs change the EEG?", "What does the EEG show in delirium?"],
    ["What are the EEG rhythms and their frequencies?", "What are the stages of sleep?"],
    "Discuss the uses of EEG in psychiatry.");
  s(11, "I", [39], "Pharmacokinetics and pharmacodynamics",
    ["Explain absorption, distribution, metabolism and elimination", "Describe cytochrome P450 interactions that matter for psychotropics", "Adjust prescribing for age, pregnancy, and liver and kidney disease"],
    "Stahl's Essential Psychopharmacology; Maudsley Prescribing Guidelines; K&S CTP",
    ["Which psychotropic interactions matter most with common polypharmacy?", "Why do older adults need lower doses?", "What is therapeutic drug monitoring for?"],
    ["What are half-life and steady state?", "Which psychotropics inhibit CYP2D6?"],
    "Discuss the pharmacokinetic principles relevant to psychotropic drugs.");
  s(11, "II", [39], "Anxiolytics, hypnotics and benzodiazepine dependence",
    ["Describe benzodiazepines and Z-drugs", "Recognise dependence and plan a taper", "Choose alternatives for anxiety and insomnia"],
    "Maudsley Prescribing Guidelines; Stahl's Essential Psychopharmacology; Lowinson and Ruiz's Substance Abuse",
    ["Why are benzodiazepines so widely prescribed here?", "How do you taper a long-term user?", "What are the risks in older adults?"],
    ["What are the features of benzodiazepine withdrawal?", "What is flumazenil?"],
    "Discuss benzodiazepine dependence and its management.");
  s(11, "II", [49], "Opioid use disorders and opioid substitution therapy",
    ["Assess opioid use, withdrawal and overdose", "Manage withdrawal and overdose", "Describe buprenorphine and methadone maintenance, and the law that governs them"],
    "IPS CPGs on opioid use disorders; Lowinson and Ruiz's Substance Abuse; NDPS Act 1985; Ambekar A, et al. Magnitude of Substance Use in India. New Delhi: MSJE; 2019",
    ["Why is opioid substitution therapy called harm reduction?", "How does the NDPS Act shape who can prescribe buprenorphine?", "What is the evidence on naltrexone?"],
    ["What are the signs of opioid withdrawal?", "How is an opioid overdose managed?"],
    "Discuss the management of opioid dependence.");
  s(12, "II", [49], "Tobacco, cannabis and other substances",
    ["Assess and treat tobacco dependence", "Describe cannabis-related disorders, including psychosis", "Know the substances and inhalants seen in local practice"],
    "Lowinson and Ruiz's Substance Abuse; IPS CPGs on substance use; Ambekar A, et al. 2019",
    ["Why do psychiatrists rarely treat tobacco dependence?", "What is the link between cannabis and psychosis?", "Which substances are adolescents using in your area?"],
    ["What is nicotine replacement therapy?", "What is cannabinoid hyperemesis syndrome?"],
    "Write short notes on: (a) cannabis-induced psychosis (b) treatment of tobacco dependence.");
  s(12, "I", [8], "Personality: theories and personality disorders",
    ["Describe trait and psychodynamic theories of personality", "Compare ICD-11's severity-based model with DSM-5-TR categories", "Manage borderline personality disorder and repeated self-harm"],
    "WHO ICD-11 CDDR; NICE CG78; Linehan MM, et al. Arch Gen Psychiatry 1991;48:1060-4",
    ["What does ICD-11 gain by dropping most personality disorder types?", "How should a ward respond to repeated self-harm?", "Is personality disorder over- or under-diagnosed here?"],
    ["What is the five-factor model?", "What is dialectical behaviour therapy?"],
    "Discuss the classification and management of personality disorders.");
  s(12, "I", [46], "Research methodology: from question to protocol",
    ["Frame a research question with PICO and FINER", "Choose a study design and a sampling method", "Write the core sections of a protocol"],
    "Hulley SB, et al. Designing Clinical Research; ICMR National Ethical Guidelines 2017; the Thesis Navigator in this toolkit",
    ["What makes a thesis question feasible in 18 months?", "When is a cross-sectional design enough?", "What are the commonest reasons ethics committees return protocols?"],
    ["How does a cohort study differ from a case-control study?", "What is selection bias?"],
    "Discuss study designs in psychiatric research, with the strengths and limits of each.");

  /* ---------- Semester 3: specialties (months 13 to 18) ---------- */
  s(13, "III", [13], "Child development and developmental psychopathology",
    ["Describe motor, language, cognitive and social milestones", "Summarise Piaget, Erikson and attachment theory", "Link development to psychopathology"],
    "Rutter's Child and Adolescent Psychiatry; K&S CTP (child development)",
    ["How do you take a developmental history quickly and well?", "What does attachment theory explain about clinical presentations?", "How does poverty affect development?"],
    ["What are Piaget's stages?", "What are the patterns of attachment?"],
    "Discuss attachment theory and its clinical relevance.");
  s(13, "III", [28], "Intellectual disability",
    ["Diagnose disorders of intellectual development and assess severity", "Look for causes, with genetic and medical work-up", "Manage behaviour and certify disability under the RPwD Act, 2016"],
    "Rutter's Child and Adolescent Psychiatry; IPS CPGs for child and adolescent psychiatric disorders (Indian J Psychiatry 2019, Suppl 2); RPwD Act 2016",
    ["How is severity assessed in your clinic, and with which tests?", "What does disability certification need?", "How do you manage challenging behaviour without over-sedation?"],
    ["What are the common genetic causes of intellectual disability?", "What does disability certification open up for a family?"],
    "Discuss the aetiology and management of intellectual disability.");
  s(13, "III", [13], "Autism spectrum disorder",
    ["Recognise autism across ages and levels of support need", "Assess clinically, with Indian tools such as INDT-ASD and ISAA", "Plan early intervention, care of co-occurring conditions and family support"],
    "Rutter's Child and Adolescent Psychiatry; IPS CPGs for child and adolescent psychiatric disorders (2019); NICE CG128",
    ["What delays the diagnosis of autism here?", "How do you tell parents the diagnosis?", "What is the evidence for early intervention?"],
    ["What are the core features of autism?", "What is ISAA used for?"],
    "Discuss the assessment and management of autism spectrum disorder.");
  s(14, "III", [13], "ADHD across the lifespan",
    ["Diagnose ADHD in children, adolescents and adults", "Plan stimulant and non-stimulant treatment and monitoring", "Work with schools and parents"],
    "Rutter's Child and Adolescent Psychiatry; NICE NG87; MTA Cooperative Group. Arch Gen Psychiatry 1999;56:1073-86",
    ["How do you get school information when teachers will not fill in forms?", "What do parents worry about with stimulants?", "How does ADHD present in adults?"],
    ["How does methylphenidate work?", "What is atomoxetine?"],
    "Discuss the management of ADHD in a school-age child.");
  s(14, "III", [13], "Specific learning disorder, communication and motor disorders",
    ["Recognise specific learning disorder, language disorder and developmental coordination disorder", "Know the assessment and certification process", "Advise on school accommodations"],
    "Rutter's Child and Adolescent Psychiatry; RPwD Act 2016",
    ["How should a psychiatrist work with a special educator?", "Which accommodations do school boards offer?", "How do you separate a learning disorder from low intelligence or poor teaching?"],
    ["What is dyslexia?", "What is developmental coordination disorder?"],
    "Write short notes on: (a) specific learning disorder (b) developmental coordination disorder.");
  s(14, "III", [13], "Conduct disorder and oppositional defiant disorder",
    ["Diagnose oppositional defiant and conduct disorders and screen for ADHD and depression", "Describe parent training and multisystemic approaches", "Handle juvenile justice and safeguarding questions"],
    "Rutter's Child and Adolescent Psychiatry; NICE CG158; Juvenile Justice (Care and Protection of Children) Act 2015",
    ["Why does parent training work?", "When do you involve child protection services?", "What happens to a child in conflict with the law?"],
    ["How does oppositional defiant disorder differ from conduct disorder?", "What are callous-unemotional traits?"],
    "Discuss the aetiology and management of conduct disorder.");
  s(15, "III", [13], "Emotional disorders of childhood, elimination disorders and tics",
    ["Diagnose separation anxiety, selective mutism, enuresis, encopresis and tic disorders", "Plan behavioural treatment first", "Know when medicines help"],
    "Rutter's Child and Adolescent Psychiatry; IPS CPGs for child and adolescent psychiatric disorders (2019)",
    ["How do you manage enuresis without shaming the child?", "When does a tic disorder need medicine?", "How do anxious parents shape a child's anxiety?"],
    ["What is the enuresis alarm method?", "What is Tourette syndrome?"],
    "Write short notes on: (a) nocturnal enuresis (b) Tourette syndrome.");
  s(15, "III", [13], "Adolescent psychiatry: depression, self-harm and early psychosis",
    ["Assess adolescents alone and with parents, with clear limits to confidentiality", "Manage adolescent depression and self-harm", "Recognise at-risk mental states and early psychosis"],
    "Rutter's Child and Adolescent Psychiatry; NICE NG134; MHCA 2017 (admission of minors)",
    ["What do you tell an adolescent about confidentiality?", "Which antidepressant is preferred in adolescents, and what warning goes with it?", "How does admission of a minor work under the Act?"],
    ["What is the HEADSS assessment?", "What is an at-risk mental state?"],
    "Discuss the assessment and management of depression in adolescents.");
  s(15, "II", [18], "Eating disorders",
    ["Diagnose anorexia nervosa, bulimia nervosa, binge eating disorder and ARFID", "Assess medical risk and refeeding syndrome", "Plan family-based and psychological treatment"],
    "NICE NG69; New Oxford Textbook of Psychiatry; Royal College of Psychiatrists. Medical emergencies in eating disorders (MEED) guidance",
    ["Are eating disorders rare in India, or rarely recognised?", "What are the warning signs of refeeding syndrome?", "How does family-based treatment work?"],
    ["What is ARFID?", "Which blood tests do you monitor in severe anorexia nervosa?"],
    "Discuss the medical complications and management of anorexia nervosa.");
  s(16, "II", [44], "Sleep-wake disorders",
    ["Assess insomnia, hypersomnolence, circadian rhythm disorders, parasomnias and sleep-related breathing disorders", "Deliver the components of CBT for insomnia", "Know when to refer for polysomnography"],
    "K&S CTP; New Oxford Textbook of Psychiatry",
    ["Why is CBT for insomnia the first-line treatment?", "How do you screen for obstructive sleep apnoea?", "Which drugs disturb sleep?"],
    ["What is sleep hygiene, and why is it not enough on its own?", "What is narcolepsy?"],
    "Discuss the evaluation and management of chronic insomnia.");
  s(16, "II", [43], "Sexual dysfunctions, paraphilias and gender incongruence",
    ["Assess sexual dysfunction, including drug causes", "Describe ICD-11's changes for sexual health and gender incongruence", "Manage common dysfunctions and Dhat syndrome sensitively"],
    "WHO ICD-11 CDDR; IPS CPGs on sexual dysfunction; K&S CTP",
    ["Why did ICD-11 move gender incongruence out of the mental disorders chapter?", "How do you ask about sexual side effects in a crowded OPD?", "How do you treat premature ejaculation?"],
    ["What is the sexual response cycle?", "What are the sexual side effects of SSRIs?"],
    "Discuss the classification and management of sexual dysfunctions.");
  s(16, "II", [34, 35], "Women's mental health: PMDD, perinatal and postpartum disorders",
    ["Diagnose premenstrual dysphoric disorder, perinatal depression and postpartum psychosis", "Weigh medication risks in pregnancy and breastfeeding", "Plan care for mother and infant together"],
    "NICE CG192; Maudsley Prescribing Guidelines (pregnancy and breastfeeding); IPS CPGs on perinatal psychiatry",
    ["How do you decide whether to continue a mood stabiliser in pregnancy?", "Why is postpartum psychosis an emergency?", "What support exists for mothers in your district?"],
    ["What are the risk factors for postpartum psychosis?", "Which antidepressants are preferred during breastfeeding, and why?"],
    "Discuss the management of postpartum psychiatric disorders.");
  s(17, "III", [15], "Consultation-liaison psychiatry: models and common referrals",
    ["Describe consultation and liaison models", "Handle common referrals: delirium, depression in medical illness, self-harm and capacity", "Write a consultation note people act on"],
    "K&S CTP (consultation-liaison psychiatry); Lishman's Organic Psychiatry",
    ["What makes a referring physician read your note?", "How do you assess capacity for a medical decision?", "How should psychiatry work in the emergency department?"],
    ["How does consultation differ from liaison?", "What does a psychiatrist add to a palliative care team?"],
    "Discuss the scope and models of consultation-liaison psychiatry.");
  s(17, "IV", [32], "Psychiatric aspects of medical illness: endocrine, infections, HIV and autoimmune disorders",
    ["Recognise psychiatric presentations of thyroid, adrenal, metabolic and autoimmune disease", "Know the neuropsychiatry of HIV and other infections", "Plan investigations for an atypical presentation"],
    "Lishman's Organic Psychiatry; K&S CTP",
    ["Which investigations should every first episode of psychosis have?", "When would you suspect autoimmune encephalitis?", "How does HIV-associated neurocognitive disorder present?"],
    ["What are the psychiatric features of hypothyroidism?", "What is anti-NMDA receptor encephalitis?"],
    "Discuss the psychiatric manifestations of endocrine disorders.");
  s(17, "III", [41], "Psychosomatic medicine and chronic pain",
    ["Explain biopsychosocial models of illness", "Assess and treat depression and anxiety in chronic physical illness", "Manage chronic pain with psychological and drug treatments"],
    "K&S CTP; New Oxford Textbook of Psychiatry",
    ["What is the evidence linking psychological factors and heart disease?", "How should antidepressants be used in chronic pain?", "How do you avoid harm from opioids in chronic pain?"],
    ["What is alexithymia?", "What is the gate control theory of pain?"],
    "Discuss the psychiatric aspects of chronic pain and its management.");
  s(18, "III", [53], "Geriatric psychiatry: depression, psychosis and prescribing in older adults",
    ["Recognise late-life depression and late-onset psychosis", "Prescribe safely with multimorbidity and many medicines", "Address elder abuse, capacity and caregiver needs"],
    "IPS CPGs for geriatric psychiatry (Indian J Psychiatry 2018, Suppl 3); New Oxford Textbook of Psychiatry; Maudsley Prescribing Guidelines",
    ["How does depression in older adults differ from depression in younger adults?", "What are the risks of antipsychotics in dementia?", "How do you assess for elder abuse?"],
    ["What is depressive pseudodementia?", "What are the Beers criteria?"],
    "Discuss the management of depression in the elderly.");
  s(18, "IV", [31], "Movement disorders, including medication-induced movement disorders",
    ["Recognise parkinsonism, dystonia, akathisia, tardive dyskinesia and neuroleptic malignant syndrome", "Rate them with standard scales", "Prevent and manage them"],
    "Maudsley Prescribing Guidelines; Lishman's Organic Psychiatry",
    ["How do you tell akathisia from agitation?", "What treatments exist for tardive dyskinesia?", "Why avoid routine anticholinergics?"],
    ["What is the Barnes Akathisia Rating Scale?", "What are the features of tardive dyskinesia?"],
    "Discuss antipsychotic-induced movement disorders and their management.");
  s(18, "I", [6], "Neurogenetic disorders and genetic counselling",
    ["Describe the genetics of the major psychiatric disorders and neurogenetic syndromes", "Know chromosomal and single-gene conditions with psychiatric features", "Counsel families about risk"],
    "K&S CTP (genetics); Lishman's Organic Psychiatry",
    ["What can you honestly tell a parent about the risk of schizophrenia in their child?", "Where do chromosomal microarray and exome sequencing help?", "How does consanguinity affect risk counselling?"],
    ["What is fragile X syndrome?", "What is heritability?"],
    "Discuss the genetics of schizophrenia, with a note on genetic counselling.");

  /* ---------- Semester 4: psychology, psychotherapy and community (months 19 to 24) ---------- */
  s(19, "I", [26], "Learning theories and their clinical applications",
    ["Describe classical conditioning, operant conditioning and social learning", "Apply them in behaviour therapy", "Explain learned helplessness and its link to depression"],
    "K&S CTP (psychology); New Oxford Textbook of Psychiatry",
    ["How does operant conditioning explain challenging behaviour in children?", "What is a token economy and where is it used?", "How does social learning explain substance use in adolescents?"],
    ["What is extinction?", "What are schedules of reinforcement?"],
    "Discuss operant conditioning and its applications in psychiatry.");
  s(19, "I", [27], "Memory: models and disorders",
    ["Describe models of memory and their anatomy", "Distinguish the amnesic syndromes", "Assess memory at the bedside and with tests"],
    "Lishman's Organic Psychiatry; K&S CTP",
    ["How do you separate dissociative amnesia from organic amnesia?", "What does Korsakoff syndrome teach about memory?", "How reliable is memory for trauma?"],
    ["How does anterograde amnesia differ from retrograde amnesia?", "What is working memory?"],
    "Discuss the neurobiology of memory and its disorders.");
  s(19, "I", [33], "Neuropsychology and neuropsychological assessment",
    ["Describe the main cognitive domains and the tests for each", "Read a neuropsychological report critically", "Know the Indian tests and norms available"],
    "Lishman's Organic Psychiatry; NIMHANS Neuropsychological Battery manuals",
    ["When should you ask for neuropsychological testing?", "How do education and language affect results?", "What can a report not tell you?"],
    ["What is the Wisconsin Card Sorting Test?", "What is executive function?"],
    "Write short notes on: (a) tests of frontal lobe function (b) neuropsychological assessment in dementia.");
  s(20, "I", [38, 37], "Psychometry: intelligence, personality and projective tests",
    ["Describe the intelligence tests used in India", "Describe personality inventories and projective tests", "Understand validity and reliability, and know when to refer"],
    "K&S CTP (psychological testing); Anastasi A, Urbina S. Psychological Testing",
    ["Which intelligence tests have Indian norms?", "What can projective tests add, and what are their limits?", "How do you write a referral question a psychologist can answer?"],
    ["How does validity differ from reliability?", "What is the MMPI?"],
    "Discuss the assessment of intelligence.");
  s(20, "I", [36], "Psychodynamic theory: Freud, ego psychology and object relations",
    ["Describe Freud's topographical and structural models", "Summarise ego psychology, object relations and self psychology", "Use psychodynamic ideas to understand a patient"],
    "K&S CTP (theories of personality and psychopathology); Gabbard GO. Psychodynamic Psychiatry in Clinical Practice",
    ["What can psychodynamic thinking add in a busy OPD?", "How does transference show up on a ward?", "Which psychodynamic ideas have empirical support?"],
    ["What is the structural model of the mind?", "What is transference?"],
    "Discuss Freud's theory of psychosexual development.");
  s(20, "I", [36], "Defence mechanisms and their clinical use",
    ["Classify defence mechanisms by maturity", "Recognise them in patients, and in ourselves", "Use them in a formulation"],
    "K&S CTP; Vaillant GE. Ego Mechanisms of Defense",
    ["How would you explain a defence to a patient without jargon?", "Which defences show up in a doctor's burnout?", "Where do defences belong in a formulation?"],
    ["What is projective identification?", "Give examples of mature defences."],
    "Classify defence mechanisms with clinical examples.");
  s(21, "III", [42], "Supportive psychotherapy",
    ["Describe the aims and techniques of supportive psychotherapy", "Deliver it within OPD time", "Record sessions in your psychotherapy log"],
    "Grover S, et al. IPS CPG for supportive psychotherapy. Indian J Psychiatry 2020;62(Suppl 2):S173-82; Winston A, et al. Learning Supportive Psychotherapy",
    ["What makes supportive therapy a skilled treatment and not just reassurance?", "How do you end therapy well?", "How do you get supervision when none is offered?"],
    ["What are the techniques of supportive psychotherapy?", "Who is it best suited for?"],
    "Discuss supportive psychotherapy: indications and techniques.");
  s(21, "III", [42], "Cognitive behaviour therapy: model and techniques",
    ["Explain the cognitive model and CBT case formulation", "Use core techniques: thought records, behavioural activation and exposure", "Adapt CBT to Indian patients and settings"],
    "Beck JS. Cognitive Behavior Therapy: Basics and Beyond; IPS CPGs on psychotherapies",
    ["What has to change when families expect advice rather than therapy?", "How do you set homework for a patient who cannot read?", "What is the evidence for brief CBT?"],
    ["What are cognitive distortions?", "What is behavioural activation?"],
    "Discuss the principles and techniques of cognitive behaviour therapy.");
  s(21, "III", [42], "Behaviour therapy",
    ["Do a functional analysis of behaviour", "Use relaxation, exposure, contingency management and token economy", "Plan behaviour therapy for children and adults"],
    "K&S CTP; Rutter's Child and Adolescent Psychiatry (behavioural treatments)",
    ["How do you do a functional analysis in the OPD?", "Where does behaviour therapy work better than talking?", "How do you teach parents to use reinforcement?"],
    ["What is an ABC chart?", "What is progressive muscle relaxation?"],
    "Write short notes on: (a) token economy (b) functional analysis of behaviour.");
  s(22, "III", [42], "Family therapy and family interventions",
    ["Describe structural, strategic and systemic family therapy", "Deliver family psychoeducation in psychosis", "Understand the research on expressed emotion"],
    "K&S CTP; New Oxford Textbook of Psychiatry; Wig NN, et al. Expressed emotion and schizophrenia in north India. Br J Psychiatry 1987",
    ["How do joint families change family work?", "What lowers expressed emotion?", "When is family therapy the wrong choice?"],
    ["What is expressed emotion?", "What is a genogram?"],
    "Discuss family interventions in schizophrenia.");
  s(22, "III", [42], "Interpersonal therapy and other brief therapies",
    ["Describe the problem areas and phases of IPT", "Know problem-solving therapy and brief interventions", "Learn from Indian trials of lay-counsellor treatments"],
    "Weissman MM, et al. The Guide to Interpersonal Psychotherapy; Patel V, et al. Lancet 2017;389:176-85 (Healthy Activity Program)",
    ["What can psychiatrists learn from lay-counsellor trials?", "How does IPT handle role transitions?", "When is a brief therapy enough?"],
    ["What are the four problem areas in IPT?", "What is problem-solving therapy?"],
    "Write short notes on: (a) interpersonal psychotherapy (b) problem-solving therapy.");
  s(22, "III", [42], "Group therapy and motivational interviewing",
    ["Describe Yalom's therapeutic factors and the stages of a group", "Use the spirit and core skills of motivational interviewing", "Apply both in addiction and inpatient settings"],
    "Yalom ID, Leszcz M. The Theory and Practice of Group Psychotherapy; Miller WR, Rollnick S. Motivational Interviewing",
    ["How do you run a ward group when members change every day?", "What does change talk sound like in your patients' language?", "Where does motivational interviewing fail?"],
    ["What are the stages of change?", "What does OARS stand for?"],
    "Discuss motivational interviewing and its use in substance use disorders.");
  s(23, "III", [14], "Community psychiatry and the National Mental Health Programme",
    ["Describe the history and components of the NMHP and the District Mental Health Programme", "Know the National Mental Health Policy 2014 and Tele MANAS", "Plan community care with few specialists"],
    "National Mental Health Policy of India, 2014; National Mental Health Survey of India 2015-16; Chatterjee S, et al. Lancet 2014;383:1385-94 (COPSI)",
    ["What has the District Mental Health Programme achieved, and where has it fallen short?", "What can a district psychiatrist realistically do in a week?", "How does Tele MANAS work, and who uses it?"],
    ["When was the National Mental Health Programme launched?", "What are the components of the District Mental Health Programme?"],
    "Discuss the National Mental Health Programme, with a note on the District Mental Health Programme.");
  s(23, "III", [14], "Mental health in primary care and task sharing",
    ["Describe the treatment gap and task-sharing models", "Train and supervise non-specialists", "Use mhGAP and the Indian trial evidence"],
    "WHO mhGAP Intervention Guide; Patel V, et al. Lancet 2010;376:2086-95 (MANAS); Patel V, et al. Lancet 2017;389:176-85",
    ["What should a medical officer manage without a psychiatrist?", "How do you supervise counsellors from a distance?", "What did the MANAS trial find in public and private facilities?"],
    ["What is the treatment gap?", "What is mhGAP?"],
    "Discuss the role of task sharing in reducing the mental health treatment gap in India.");
  s(23, "III", [52], "Psychiatric rehabilitation",
    ["Assess disability with tools such as IDEAS", "Plan vocational, social and residential rehabilitation", "Use the benefits of the RPwD Act, 2016 for people with mental illness"],
    "RPwD Act 2016; Indian Disability Evaluation and Assessment Scale (IDEAS) manual; K&S CTP",
    ["What rehabilitation is possible without a day care centre?", "How is disability certified for mental illness?", "What does supported employment look like here?"],
    ["What is IDEAS?", "What is the ICF model of functioning and disability?"],
    "Discuss the principles of psychiatric rehabilitation.");
  s(24, "III", [14], "Epidemiology of mental disorders in India",
    ["Interpret prevalence, incidence and burden measures", "Summarise the National Mental Health Survey 2015-16 and Global Burden of Disease estimates for India", "Critique survey methods"],
    "Gururaj G, et al. National Mental Health Survey of India 2015-16. NIMHANS; 2016; India State-Level Disease Burden Initiative Mental Disorders Collaborators. Lancet Psychiatry 2020;7:148-61",
    ["Why do surveys find less illness than clinicians expect?", "What does the treatment gap figure mean in practice?", "How should national findings shape your district's services?"],
    ["What is a DALY?", "How does prevalence differ from incidence?"],
    "Discuss the epidemiology of mental disorders in India.");
  s(24, "I", [46], "Biostatistics I: describing data and testing hypotheses",
    ["Describe data with the right summary measures", "Explain p values, confidence intervals and errors", "Interpret effect sizes"],
    "Hulley SB, et al. Designing Clinical Research; Altman DG. Practical Statistics for Medical Research",
    ["Why is p = 0.06 not 'a trend'?", "When do you report a median?", "What does a 95% confidence interval mean?"],
    ["What are type I and type II errors?", "What is power?"],
    "Write short notes on: (a) confidence interval (b) type I and type II errors.");
  s(24, "I", [46], "Biostatistics II: choosing and interpreting tests",
    ["Choose tests by question, data type and design", "Interpret regression output", "Read a results section critically"],
    "Altman DG. Practical Statistics for Medical Research; the Which test? helper in this toolkit",
    ["When is a non-parametric test the right choice?", "What does an adjusted odds ratio mean?", "How do multiple comparisons mislead?"],
    ["When do you use a chi-square test?", "What is logistic regression used for?"],
    "Discuss the choice of statistical tests in a cross-sectional study.");

  /* ---------- Semester 5: law, ethics and special topics (months 25 to 30) ---------- */
  s(25, "III", [24], "Forensic psychiatry I: criminal responsibility and fitness to stand trial",
    ["Describe the legal test of unsoundness of mind and how it is assessed", "Assess fitness to stand trial", "Write a court report and give evidence"],
    "Bharatiya Nyaya Sanhita, 2023, section 22 (formerly IPC section 84); New Oxford Textbook of Psychiatry (forensic chapters); K&S CTP",
    ["How does legal unsoundness of mind differ from medical diagnosis?", "What makes a court report useful?", "How do you stay neutral when the police bring the patient?"],
    ["What is the legal test of unsoundness of mind?", "What is fitness to stand trial?"],
    "Discuss the role of the psychiatrist in assessing criminal responsibility.");
  s(25, "III", [24], "Forensic psychiatry II: civil matters",
    ["Assess testamentary capacity and capacity to marry and consent", "Know the psychiatric grounds in divorce and guardianship law", "Handle certificates and court summons"],
    "New Oxford Textbook of Psychiatry; Hindu Marriage Act 1955 (section 13); MHCA 2017; RPwD Act 2016 (guardianship, section 14)",
    ["What is testamentary capacity?", "When can mental illness be grounds for divorce?", "How should a psychiatrist answer a summons?"],
    ["What is the Banks v Goodfellow test?", "What is limited guardianship?"],
    "Discuss the psychiatrist's role in civil law matters.");
  s(25, "III", [24], "The Rights of Persons with Disabilities Act, 2016 and disability certification",
    ["Describe the rights and benefits under the Act", "Certify disability in mental illness, intellectual disability, autism and specific learning disability", "Use the UDID system"],
    "RPwD Act 2016; Government of India guidelines for assessing the extent of specified disabilities (latest notification)",
    ["Which specified disabilities matter in psychiatry?", "How is the percentage of disability decided?", "Which benefits matter most to families?"],
    ["What is the UDID card?", "What is benchmark disability?"],
    "Discuss the provisions of the Rights of Persons with Disabilities Act, 2016 relevant to psychiatry.");
  s(26, "III", [24], "The NDPS Act and the law on substance use",
    ["Describe the parts of the NDPS Act that matter to psychiatrists", "Know the rules for prescribing controlled drugs and running treatment centres", "Apply section 64A for people who seek treatment"],
    "NDPS Act 1985 and NDPS (Amendment) Act 2014; Lowinson and Ruiz's Substance Abuse",
    ["How does the law shape opioid substitution therapy?", "What does section 64A offer a patient?", "How should a psychiatrist respond to a police request for information?"],
    ["What are essential narcotic drugs?", "What does section 64A provide?"],
    "Discuss the NDPS Act and its relevance to psychiatric practice.");
  s(26, "III", [22], "Ethics in psychiatry",
    ["Apply the four principles and other frameworks to psychiatric dilemmas", "Handle confidentiality, coercion and boundaries", "Know the professional conduct rules that apply to you"],
    "K&S CTP (ethics); Bloch S, Green SA, eds. Psychiatric Ethics",
    ["When can you break confidentiality?", "Is involuntary treatment ever ethical?", "What are boundary violations, and how do they start?"],
    ["What are the four principles of biomedical ethics?", "What is the Tarasoff principle?"],
    "Discuss the ethical issues in psychiatric practice.");
  s(26, "III", [16], "Culture-bound syndromes and cultural formulation",
    ["Describe culture-related syndromes seen in India", "Use the DSM-5-TR Cultural Formulation Interview", "Avoid both pathologising and dismissing cultural beliefs"],
    "DSM-5-TR (Cultural Formulation Interview); New Oxford Textbook of Psychiatry",
    ["Is Dhat syndrome a culture-bound syndrome or a culturally shaped presentation?", "How do faith healing and psychiatry coexist?", "How do you ask about a patient's explanatory model?"],
    ["What is koro?", "What is an explanatory model?"],
    "Write short notes on: (a) culture-bound syndromes (b) cultural formulation.");
  s(27, "III", [51], "Transcultural psychiatry",
    ["Describe how culture shapes symptoms, help-seeking and outcome", "Discuss the WHO cross-cultural outcome studies and their critiques", "Practise cultural humility"],
    "Jablensky A, et al. Psychol Med Monogr Suppl 1992;20:1-97; New Oxford Textbook of Psychiatry",
    ["Why might outcomes differ across cultures?", "What are the critiques of the 'better outcome in developing countries' finding?", "How does language shape assessment?"],
    ["What was the International Pilot Study of Schizophrenia?", "What is cultural humility?"],
    "Discuss the influence of culture on psychiatric disorders.");
  s(27, "II", [25], "Impulse-control disorders and behavioural addictions",
    ["Diagnose kleptomania, pyromania, intermittent explosive disorder and compulsive sexual behaviour disorder", "Recognise gambling and gaming disorder", "Plan treatment"],
    "WHO ICD-11 CDDR; K&S CTP",
    ["Is gaming disorder over-diagnosed in adolescents?", "How do you assess problematic smartphone use?", "Which treatments have evidence?"],
    ["How does ICD-11 define gaming disorder?", "Where does ICD-11 classify trichotillomania?"],
    "Discuss gaming disorder: diagnosis and management.");
  s(27, "II", [23, 29], "Factitious disorder and malingering",
    ["Distinguish factitious disorder, malingering and functional disorders", "Assess suspected feigning ethically", "Know the medico-legal implications"],
    "New Oxford Textbook of Psychiatry; K&S CTP",
    ["How do you raise a suspicion of feigning without accusing?", "What is factitious disorder imposed on another?", "How do tests of effort work?"],
    ["What is Ganser syndrome?", "What is Munchausen syndrome?"],
    "Write short notes on: (a) malingering (b) factitious disorder.");
  s(28, "II", [48], "Stupor and catatonia",
    ["Recognise catatonia with the Bush-Francis scale", "Find medical, neurological and psychiatric causes of stupor", "Treat with benzodiazepines and ECT, and watch for malignant catatonia"],
    "Lishman's Organic Psychiatry; K&S CTP; Bush G, et al. Acta Psychiatr Scand 1996;93:129-36",
    ["Why is catatonia seen often in Indian inpatient units?", "What is the lorazepam challenge test?", "When is catatonia an emergency?"],
    ["What are the signs of catatonia?", "What is malignant catatonia?"],
    "Discuss the aetiology and management of catatonia.");
  s(28, "III", [9], "Child and adult abuse and neglect",
    ["Recognise physical, sexual and emotional abuse and neglect", "Know mandatory reporting under the POCSO Act, 2012", "Respond to intimate partner violence and elder abuse"],
    "POCSO Act 2012; Protection of Women from Domestic Violence Act 2005; Rutter's Child and Adolescent Psychiatry",
    ["What must you do when a child discloses abuse?", "How do you document injuries and statements?", "How do you support an adult survivor who does not want police involvement?"],
    ["What does section 19 of the POCSO Act require?", "What are the long-term psychiatric effects of childhood abuse?"],
    "Discuss the psychiatric consequences of child sexual abuse and the role of the psychiatrist.");
  s(28, "I", [5], "Psychoneuroendocrinology and psychoneuroimmunology",
    ["Describe the HPA, thyroid and gonadal axes in psychiatric disorders", "Explain the inflammation hypotheses of depression and psychosis", "Judge their clinical relevance"],
    "K&S CTP (neural sciences); Lishman's Organic Psychiatry",
    ["What does the dexamethasone suppression test tell us now?", "Should anti-inflammatory drugs be tried in depression?", "How does stress affect immunity?"],
    ["What is the HPA axis?", "What are cytokines?"],
    "Discuss the role of the HPA axis in psychiatric disorders.");
  s(29, "I", [4], "Chronobiology and circadian rhythms in psychiatry",
    ["Describe the circadian system and how it is regulated", "Link circadian disruption to mood disorders", "Use the principles of chronotherapy"],
    "K&S CTP; New Oxford Textbook of Psychiatry",
    ["How does shift work affect doctors' mental health?", "What is the evidence for bright light therapy?", "How does melatonin work?"],
    ["What is the suprachiasmatic nucleus?", "What is delayed sleep phase disorder?"],
    "Discuss circadian rhythms and their relevance to mood disorders.");
  s(29, "II", [30], "Treatment-resistant depression and newer strategies",
    ["Define treatment-resistant depression", "Plan optimisation, switching, augmentation and ECT", "Weigh ketamine and esketamine"],
    "Rush AJ, et al. Am J Psychiatry 2006;163:1905-17 (STAR*D); Maudsley Prescribing Guidelines; Lam RW, et al. Can J Psychiatry 2024 (CANMAT 2023 update)",
    ["What does STAR*D teach about steps of treatment?", "Who should be considered for ketamine?", "How common is pseudo-resistance in your OPD?"],
    ["What is pseudo-resistance?", "What are the augmentation strategies?"],
    "Discuss the management of treatment-resistant depression.");
  s(29, "IV", [19], "Neuromodulation: rTMS, tDCS and deep brain stimulation",
    ["Explain how rTMS, tDCS and DBS work", "Know the indications and the evidence", "Know safety and consent"],
    "IPS CPGs on brain stimulation; K&S CTP",
    ["Who should be offered rTMS in a public hospital?", "What is theta-burst stimulation?", "Where does DBS stand for OCD?"],
    ["What is the motor threshold?", "What are the side effects of rTMS?"],
    "Write short notes on: (a) rTMS (b) tDCS.");
  s(30, "III", [21], "Emotional intelligence and the psychiatrist's own wellbeing",
    ["Describe models of emotional intelligence", "Recognise burnout and compassion fatigue", "Plan supervision and self-care"],
    "K&S CTP; Goleman D. Emotional Intelligence",
    ["How does burnout show up in residents?", "Which supervision structures protect trainees?", "How do you cope when a patient dies by suicide during your training?"],
    ["What are the components of emotional intelligence?", "What is burnout?"],
    "Write short notes on: (a) emotional intelligence (b) burnout in doctors.");
  s(30, "II", [40], "Other psychotic disorders: delusional disorder, schizoaffective disorder and acute and transient psychoses",
    ["Diagnose delusional disorder, schizoaffective disorder and acute and transient psychotic disorder", "Know their course and treatment", "Debate their validity"],
    "WHO ICD-11 CDDR; K&S CTP; Fish's Clinical Psychopathology",
    ["Is schizoaffective disorder a valid category?", "Why are acute and transient psychoses common in India?", "How do you treat delusional disorder when the patient denies illness?"],
    ["What are the types of delusional disorder?", "What is acute and transient psychotic disorder?"],
    "Discuss acute and transient psychotic disorders.");
  s(30, "II", [29], "Bereavement, non-adherence and problems of living",
    ["Distinguish normal grief from prolonged grief disorder", "Assess and improve adherence", "Help with borderline intellectual functioning and life-phase problems"],
    "WHO ICD-11 CDDR (prolonged grief disorder); K&S CTP",
    ["When is grief a disorder?", "Why do patients stop their medicines?", "How do you help a student with borderline intellectual functioning?"],
    ["What is prolonged grief disorder?", "What are the causes of non-adherence?"],
    "Discuss prolonged grief disorder.");

  /* ---------- Semester 6: recent advances (months 31 and 32), then revision ---------- */
  s(31, "IV", [], "Recent advances in schizophrenia",
    ["Describe muscarinic and other new mechanisms", "Summarise advances in long-acting treatment and clozapine use", "Know the evidence on early intervention services"],
    "Kaul I, et al. Lancet 2024;403:160-70 (EMERGENT-2); recent reviews in the Indian Journal of Psychiatry and Lancet Psychiatry",
    ["What is new about xanomeline-trospium?", "Should early intervention services be built here?", "What needs remain unmet?"],
    ["How does xanomeline act?", "What is coordinated specialty care?"],
    "Write short notes on recent advances in the treatment of schizophrenia.");
  s(31, "IV", [], "Recent advances in mood disorders",
    ["Describe rapid-acting antidepressants", "Summarise psychedelic research and its limits", "Know digital and lay-delivered treatments"],
    "Carhart-Harris R, et al. N Engl J Med 2021;384:1402-11; Goodwin GM, et al. N Engl J Med 2022;387:1637-48",
    ["Can psychedelic trials be blinded?", "What would it take to use esketamine in your service?", "What does task-sharing research offer?"],
    ["What is esketamine?", "How does psilocybin act?"],
    "Write short notes on recent advances in the treatment of depression.");
  s(31, "IV", [], "Recent advances in child and adolescent psychiatry",
    ["Summarise new evidence in autism, ADHD and adolescent depression", "Know digital and school-based interventions", "Discuss the debates on screen use"],
    "Rutter's Child and Adolescent Psychiatry; recent reviews in the Journal of the Indian Association for Child and Adolescent Mental Health",
    ["What does the evidence say about screen time?", "What is new in early autism intervention?", "How should school mental health programmes be evaluated?"],
    ["What is parent-mediated intervention in autism?", "What is viloxazine?"],
    "Write short notes on recent advances in child and adolescent psychiatry.");
  s(32, "IV", [], "Recent advances in addiction psychiatry",
    ["Summarise new treatments and harm-reduction approaches", "Know digital interventions", "Discuss policy changes in India"],
    "Lowinson and Ruiz's Substance Abuse; recent reviews",
    ["Should naloxone be available more widely?", "What is the early evidence on GLP-1 receptor agonists in alcohol use disorder?", "How do treatment gaps compare across substances?"],
    ["What is long-acting injectable buprenorphine?", "What is contingency management?"],
    "Write short notes on recent advances in the management of substance use disorders.");
  s(32, "IV", [53], "Recent advances in dementia and old age psychiatry",
    ["Describe anti-amyloid antibodies and their limits", "Know blood biomarkers", "Apply the 2024 Lancet Commission risk factors"],
    "van Dyck CH, et al. N Engl J Med 2023;388:9-21 (lecanemab); Livingston G, et al. Lancet 2024;404:572-628",
    ["Are anti-amyloid drugs relevant here today?", "What is ARIA?", "Which risk factors can a district programme address?"],
    ["What is lecanemab?", "What is plasma p-tau217?"],
    "Write short notes on recent advances in Alzheimer's disease.");
  s(32, "IV", [], "Digital psychiatry, telepsychiatry and AI",
    ["Describe telepsychiatry rules and practice in India", "Evaluate apps, digital phenotyping and AI tools", "Discuss ethics and data protection"],
    "Telemedicine Practice Guidelines 2020 (Government of India); Telepsychiatry Operational Guidelines 2020 (NIMHANS, IPS and Telemedicine Society of India)",
    ["What can and cannot be done by telepsychiatry?", "How should residents use AI chatbots for study, and where should they stop?", "Who owns patient data in mental health apps?"],
    ["What do the Telemedicine Practice Guidelines 2020 allow?", "What is digital phenotyping?"],
    "Discuss telepsychiatry in India.");

  /* ---------- Journal club: one a month ---------- */
  var J = [
    [1, "How to read a paper", "No paper this month. Learn the appraisal checklist on one short original article your chair picks from the Indian Journal of Psychiatry.", "The checklist below: question, design, participants, measurement, results, bias and applicability.", ["What makes a paper's question clear?", "Which design answers which kind of question?"]],
    [2, "Rosenhan DL. On being sane in insane places. Science 1973;179:250-8", "Diagnosis, validity and research ethics", "A famous study with famous critiques. Separate what it showed from what it is said to show.", ["Would this study pass an ethics committee today?", "What did critics say about its method and conclusions?"]],
    [3, "Kane J, Honigfeld G, Singer J, Meltzer H. Clozapine for the treatment-resistant schizophrenic. Arch Gen Psychiatry 1988;45:789-96", "How resistance was defined, and a blinded comparison", "The trial that brought clozapine back. Look at how participants were selected.", ["How did the trial confirm treatment resistance before randomisation?", "Does the result apply to your patients?"]],
    [4, "Lieberman JA, et al. Effectiveness of antipsychotic drugs in patients with chronic schizophrenia. N Engl J Med 2005;353:1209-23 (CATIE)", "Pragmatic trials and discontinuation as an outcome", "Large, publicly funded and widely debated.", ["Why use all-cause discontinuation as the primary outcome?", "What does CATIE say about first- versus second-generation drugs?"]],
    [5, "Cipriani A, et al. Comparative efficacy and acceptability of 21 antidepressant drugs. Lancet 2018;391:1357-66", "Network meta-analysis", "Learn how indirect comparisons work, and their assumptions.", ["What is transitivity, and why does it matter?", "How would you explain the results to a patient?"]],
    [6, "A recent paper of your choice", "Recent paper", "Choose an original article from the last three months of the Indian Journal of Psychiatry, Indian Journal of Psychological Medicine or Asian Journal of Psychiatry.", ["Would it change practice here?", "What would you have done differently?"]],
    [7, "Geddes JR, et al. Lithium plus valproate combination therapy versus monotherapy for relapse prevention in bipolar I disorder (BALANCE). Lancet 2010;375:385-95", "Open-label trials and relapse prevention", "Judge what open-label design costs and gains.", ["How could the open-label design bias the result?", "How does BALANCE shape lithium use?"]],
    [8, "Patel V, et al. Effectiveness of an intervention led by lay health counsellors for depressive and anxiety disorders in primary care in Goa, India (MANAS). Lancet 2010;376:2086-95", "Cluster randomised trials and task sharing", "An Indian trial that shaped global policy.", ["Why randomise clinics rather than patients?", "Why might results differ between public and private facilities?"]],
    [9, "Gururaj G, et al. National Mental Health Survey of India, 2015-16. Bengaluru: NIMHANS; 2016", "Survey methods, prevalence and the treatment gap", "Read the methods chapter closely.", ["How were households and individuals sampled?", "Which disorders are likely under-counted, and why?"]],
    [10, "A recent paper of your choice", "Recent paper", "Choose an original article from the last three months of a psychiatry journal.", ["Is the design right for the question?", "Is the conclusion supported by the results?"]],
    [11, "Turner EH, et al. Selective publication of antidepressant trials and its influence on apparent efficacy. N Engl J Med 2008;358:252-60", "Publication bias", "Compares what was registered with what was published.", ["How did the authors identify unpublished trials?", "How does this change how you read a meta-analysis?"]],
    [12, "Ioannidis JPA. Why most published research findings are false. PLoS Med 2005;2:e124", "Pre-study odds, bias and small studies", "A short essay with a model behind it.", ["Which of its corollaries apply to psychiatric research?", "What protects a field against false findings?"]],
    [13, "MTA Cooperative Group. A 14-month randomized clinical trial of treatment strategies for attention-deficit/hyperactivity disorder. Arch Gen Psychiatry 1999;56:1073-86", "Multi-arm trials and long-term follow-up", "Read with the later follow-up debate in mind.", ["What did careful medication management add over community care?", "Why are the long-term follow-ups hard to interpret?"]],
    [14, "A recent paper of your choice", "Recent paper", "Choose a recent child and adolescent psychiatry paper.", ["Who was excluded, and does that matter?", "How large and precise is the effect?"]],
    [15, "Caspi A, et al. Influence of life stress on depression: moderation by a polymorphism in the 5-HTT gene. Science 2003;301:386-9", "Gene-environment interaction and replication", "An influential finding that later studies struggled to replicate.", ["What is a gene-environment interaction?", "Why did replications disagree?"]],
    [16, "Linehan MM, et al. Cognitive-behavioral treatment of chronically parasuicidal borderline patients. Arch Gen Psychiatry 1991;48:1060-4", "Small trials and the choice of comparison", "The first trial of dialectical behaviour therapy.", ["What was the comparison group, and why does it matter?", "Could you deliver a version of DBT here?"]],
    [17, "Patel V, et al. Suicide mortality in India: a nationally representative survey. Lancet 2012;379:2343-51", "Verbal autopsy and national mortality data", "How suicide deaths were counted, and why official figures differ.", ["What is a verbal autopsy?", "What does the age and sex pattern suggest for prevention?"]],
    [18, "A recent paper of your choice", "Recent paper", "Choose a recent addiction psychiatry paper.", ["Could bias or confounding explain the result?", "Does it apply to your patients?"]],
    [19, "Chatterjee S, et al. Effectiveness of a community-based intervention for people with schizophrenia and their caregivers in India (COPSI). Lancet 2014;383:1385-94", "Complex interventions in the community", "Indian evidence for community care.", ["What were the components of the intervention?", "Was the effect large enough to matter?"]],
    [20, "Elkin I, et al. National Institute of Mental Health Treatment of Depression Collaborative Research Program. Arch Gen Psychiatry 1989;46:971-82", "Psychotherapy versus medication trials", "A landmark comparison of CBT, IPT, imipramine and placebo with clinical management.", ["How do you blind a psychotherapy trial?", "What does the result for severe depression suggest?"]],
    [21, "Thara R. Twenty-year course of schizophrenia: the Madras Longitudinal Study. Can J Psychiatry 2004;49:564-9", "Cohort studies and attrition", "Indian long-term outcome data.", ["How does loss to follow-up affect a 20-year cohort?", "What do these findings say about outcome in India?"]],
    [22, "A recent paper of your choice", "Recent paper", "Choose a recent Indian community psychiatry paper.", ["Is the sample representative?", "What should happen next?"]],
    [23, "Rush AJ, et al. Acute and longer-term outcomes in depressed outpatients requiring one or several treatment steps: a STAR*D report. Am J Psychiatry 2006;163:1905-17", "Sequenced treatment trials and their reanalyses", "Widely cited, and later reanalysed.", ["What happened to remission rates at each step?", "What questions have reanalyses raised?"]],
    [24, "India State-Level Disease Burden Initiative Mental Disorders Collaborators. The burden of mental disorders across the states of India: the Global Burden of Disease Study 1990-2017. Lancet Psychiatry 2020;7:148-61", "Burden estimates and modelling", "DALYs across Indian states.", ["How are DALYs estimated where data are sparse?", "How could a state use these estimates?"]],
    [25, "Tiihonen J, et al. 11-year follow-up of mortality in patients with schizophrenia: a population-based cohort study (FIN11 study). Lancet 2009;374:620-7", "Register studies and confounding by indication", "A national register cohort on antipsychotics and mortality.", ["What is confounding by indication?", "Can a register study show that drugs lower mortality?"]],
    [26, "A recent paper of your choice", "Recent paper", "Choose a recent paper on psychotherapy or psychosocial treatment.", ["How was the comparison group treated?", "Who delivered the treatment, and could your service?"]],
    [27, "UK ECT Review Group. Efficacy and safety of electroconvulsive therapy in depressive disorders: a systematic review and meta-analysis. Lancet 2003;361:799-808", "Meta-analysis, including sham-controlled trials", "Weigh old small trials carefully.", ["What did the sham ECT comparison show?", "How old and small were the included trials, and does that matter?"]],
    [28, "Kirsch I, et al. Initial severity and antidepressant benefits: a meta-analysis of data submitted to the Food and Drug Administration. PLoS Med 2008;5:e45", "Effect sizes and clinical significance", "A debated analysis of regulatory data.", ["Why use FDA data rather than published trials?", "What does 'clinically significant' mean here, and who decides?"]],
    [29, "Zarate CA Jr, et al. A randomized trial of an N-methyl-D-aspartate antagonist in treatment-resistant major depression. Arch Gen Psychiatry 2006;63:856-64", "Crossover design and blinding", "Rapid antidepressant effects of ketamine.", ["Why is blinding hard in ketamine trials?", "What does a crossover design need to be valid?"]],
    [30, "A recent paper of your choice", "Recent paper", "Choose a recent paper on neuromodulation or ECT.", ["Was there a credible sham condition?", "How long did the benefit last?"]],
    [31, "Huhn M, et al. Comparative efficacy and tolerability of 32 oral antipsychotics for the acute treatment of adults with multi-episode schizophrenia. Lancet 2019;394:939-51", "Network meta-analysis revisited", "Compare with the 2018 antidepressant network meta-analysis.", ["How do efficacy and tolerability trade off across drugs?", "How would you use this in a prescribing decision?"]],
    [32, "Livingston G, et al. Dementia prevention, intervention, and care: 2024 report of the Lancet standing Commission. Lancet 2024;404:572-628", "Population attributable fractions", "What share of dementia might be preventable, and how that is estimated.", ["What is a population attributable fraction?", "Which risk factors matter most in India?"]],
    [33, "Carhart-Harris R, et al. Trial of psilocybin versus escitalopram for depression. N Engl J Med 2021;384:1402-11", "Expectancy, blinding and secondary outcomes", "A trial whose secondary outcomes drew attention.", ["Why was the primary outcome not significant?", "How much weight should secondary outcomes carry?"]]
  ].map(function (x, i) { return { id: 'j' + (i + 1), m: x[0], t: x[1], f: x[2], n: x[3], q: x[4] }; });

  /* ---------- Case conference: one a week, rotating ---------- */
  var C = [
    ["First-episode psychosis", "Investigations done, duration of untreated psychosis, the family's explanatory model", ["Which organic causes must be excluded, and how?", "How does duration of untreated psychosis affect outcome?", "Which first antipsychotic, and why?"], "Separating primary psychosis from substance-induced and organic psychosis", "A favourite long case. Defend every investigation and every differential."],
    ["Treatment-resistant schizophrenia", "A drug history with doses, durations and evidence of adherence", ["Was resistance properly established?", "How will you start and monitor clozapine?", "What does the family fear about it?"], "Pseudo-resistance versus true resistance", "Examiners ask what counts as an adequate trial."],
    ["Catatonia", "Bush-Francis score, medical work-up, response to lorazepam", ["What are the possible causes here?", "How was the lorazepam challenge done?", "When to move to ECT, and with what consent?"], "Catatonia as a syndrome, not a diagnosis", "Know every sign by name and how to elicit it."],
    ["Mania with psychotic features", "A life chart of all episodes", ["Which drug, and why?", "Capacity and admission under the Mental Healthcare Act", "What are this patient's early warning signs?"], "Mania versus schizophrenia versus a substance-induced state", "The life chart and course specifiers."],
    ["Bipolar depression", "Past manic or hypomanic episodes and responses to treatment", ["What is the risk of an antidepressant here?", "Lithium, quetiapine or lamotrigine?", "How high is the suicide risk?"], "Clues that separate bipolar from unipolar depression", "Why not an SSRI alone?"],
    ["Recurrent depression with suicidal ideation", "A risk formulation, not just a risk level", ["How immediate is the risk, and what protects?", "Medication, psychotherapy or ECT?", "What does section 115 change?"], "Predisposing, precipitating and perpetuating factors", "Risk assessment in a long case."],
    ["Postpartum psychiatric disorder", "Timeline from delivery, infant care arrangements, feeding plan", ["Postpartum psychosis or depression?", "Which drugs are compatible with breastfeeding?", "How do we keep the infant safe and the bond intact?"], "Biological and psychosocial factors in the puerperium", "Drugs in pregnancy and lactation."],
    ["Obsessive-compulsive disorder", "Y-BOCS score and the treatment history", ["How good is insight?", "Was the SSRI dose and duration adequate?", "How would you set up exposure and response prevention?"], "OCD versus psychosis with poor insight", "Obsession, delusion or overvalued idea?"],
    ["Panic disorder presenting to medicine", "Medical tests already done", ["Which medical causes are excluded?", "How do you explain panic to this patient?", "SSRI, CBT or both?"], "The cognitive model applied to this patient", "Panic attack versus panic disorder."],
    ["Dissociative or functional neurological disorder", "Descriptions of the episodes, video if the family has one", ["Functional seizures or epilepsy?", "How will you explain the diagnosis?", "How do you involve the family without blame?"], "Stressors and maintaining factors, handled carefully", "Signs that point to a functional disorder."],
    ["Possession or trance state", "The family's explanation and any faith healing so far", ["What part does culture play here?", "How do you rule out psychosis and epilepsy?", "How do you work alongside faith healers?"], "The patient's and family's explanatory models", "Cultural formulation."],
    ["Alcohol dependence with complicated withdrawal", "Withdrawal severity charted (CIWA-Ar while the person could answer its questions, observed signs once delirious), liver tests, thiamine given", ["Delirium tremens: how was it managed?", "Was Wernicke's encephalopathy considered?", "What is the relapse prevention plan?"], "Biological, psychological and social maintaining factors", "Wernicke-Korsakoff syndrome."],
    ["Opioid dependence", "Pattern of use, route, HIV and hepatitis status", ["Substitution or detoxification?", "How do you start buprenorphine?", "What does the NDPS Act require?"], "Where is the patient on the stages of change?", "Withdrawal signs and overdose management."],
    ["Cannabis use and psychosis", "Timeline of use and symptoms", ["Induced or primary psychosis?", "How long will you follow up before deciding?", "How do you talk to the family about cannabis?"], "Cause, trigger or coincidence?", "Time course that separates induced from primary psychosis."],
    ["Delirium on a medical ward", "The medication chart and recent investigations", ["What are the likely causes?", "Is it hypoactive, and was it missed?", "Is medication needed at all?"], "Predisposing versus precipitating factors", "The Confusion Assessment Method and the medical work-up."],
    ["Dementia with behavioural and psychological symptoms", "A behaviour chart and the caregiver's account", ["What unmet need lies behind the behaviour?", "Which non-drug measures come first?", "If an antipsychotic is used, how do you weigh the risk?"], "The unmet needs model", "Types of dementia and reversible causes."],
    ["Psychosis or depression starting late in life", "Neurological examination, imaging, hearing and vision", ["Which organic causes are excluded?", "Is this the start of a dementia?", "Which drugs, at what dose?"], "Sensory loss, isolation and brain change", "Late-onset psychosis versus dementia."],
    ["ADHD in a school-age child", "Teacher reports and school records", ["Do symptoms appear in more than one setting?", "Stimulant, non-stimulant or parent training first?", "What else is present: learning disorder, ODD, anxiety?"], "Development, family and school together", "Observing and examining a child in a short case."],
    ["Autism with challenging behaviour in an adolescent", "A behaviour log and the communication profile", ["What function does the behaviour serve?", "Have pain, seizures, sleep and constipation been checked?", "Where does medication fit, if at all?"], "Behaviour as communication", "INDT-ASD, ISAA and disability certification."],
    ["Intellectual disability with behaviour problems", "Developmental history and IQ or social quotient", ["What is the level of intellectual disability?", "Is diagnostic overshadowing hiding a mental illness?", "What supports does the family have?"], "A biopsychosocial view", "Assessing intelligence and certifying disability."],
    ["Adolescent depression with self-harm", "School report and the adolescent's own account", ["What will you keep confidential, and what not?", "Fluoxetine: when and with what warning?", "How do you involve the school?"], "Developmental and family context", "The Mental Healthcare Act and minors; suicide risk in adolescents."],
    ["Anorexia nervosa", "Weight history, BMI centile, ECG and electrolytes", ["How high is the medical risk?", "How will you prevent refeeding syndrome?", "Admit, or treat as an outpatient with the family?"], "What restriction does for this patient", "Physical signs and investigations."],
    ["Borderline personality disorder with repeated self-harm", "A crisis plan and a list of past admissions", ["What does this patient need in a crisis?", "Which DBT skills could you teach on the ward?", "How do we avoid harming by over-admitting?"], "Developmental history and attachment", "Personality assessment in a long case."],
    ["Epilepsy with psychosis or depression", "Seizure diary, antiepileptic drugs and EEG", ["Ictal, postictal or interictal psychosis?", "Which interactions matter between the drugs?", "What will you say about driving and work?"], "Links between the brain disorder and the mental state", "Neurology short case skills."],
    ["A medical illness presenting as a psychiatric disorder", "All investigations and the medical team's view", ["Which red flags suggested an organic cause?", "Which tests made the difference?", "How do psychiatry and medicine share care?"], "Organic versus functional, in detail", "Which investigations, and why."],
    ["Dhat syndrome or sexual dysfunction", "The patient's own account in his own words", ["How do you assess this sensitively?", "Is there depression or anxiety underneath?", "What treatment do you offer?"], "The explanatory model", "Culture-bound syndromes."],
    ["Chronic insomnia", "A two-week sleep diary", ["What does the diary show?", "Which parts of CBT for insomnia fit this patient?", "How will you taper the hypnotic?"], "Predisposing, precipitating and perpetuating factors of insomnia", "Sleep hygiene versus CBT for insomnia."],
    ["Capacity, consent and admission under the Mental Healthcare Act", "The capacity assessment and admission forms", ["Was capacity assessed properly?", "Independent or supported admission?", "Is there a nominated representative or an advance directive?"], "Autonomy versus protection", "The sections, by number and content."],
    ["Neuroleptic malignant syndrome or serotonin syndrome", "Temperature chart, CPK and the drug history", ["Which syndrome is it, and how do you tell?", "What is the management?", "When and how would you rechallenge?"], "Drug and patient risk factors", "A common emergency viva."],
    ["Grief, adjustment disorder or depression?", "The timeline since the loss and the family's mourning customs", ["Is this prolonged grief disorder?", "How do cultural mourning practices shape the picture?", "When should you treat, and with what?"], "Normal versus pathological grief", "Prolonged grief disorder in ICD-11."]
  ].map(function (x, i) { return { id: 'c' + (i + 1), t: x[0], b: x[1], d: x[2], f: x[3], x: x[4] }; });

  /* ---------- Skills hour: the unwritten curriculum, every second month ---------- */
  var K = [
    [1, "Presenting a case in ten minutes", "Consultants, examiners and referral letters all want the same skill: the essentials, in order, quickly.", ["Watch a ten-minute presentation in this order: identifying data, complaints, course, positive findings, formulation, differentials, plan", "In pairs, present a recent case against a timer", "Give feedback with the presenter rubric"], "Kuruvilla K, Kuruvilla A. Indian J Psychiatry 2010;52:78-82; Manjunatha N. Indian J Psychiatry 2019;61:644-8"],
    [3, "Writing a discharge summary someone can use", "A discharge summary is read by a general practitioner, a pharmacist and sometimes a court.", ["Compare two de-identified summaries from your ward", "List what the next doctor needs: diagnosis, treatment with doses, what changed and why, risk, follow-up", "Rewrite one summary in 250 words"], "NMC MD Psychiatry curriculum: discharge summaries are a core skill"],
    [5, "The Mental Healthcare Act in the ward", "Admissions, capacity and the nominated representative are daily work, and documentation errors are common.", ["Walk through an independent and a supported admission with the forms", "Role-play a capacity assessment", "Check a month of ward records against the Act"], "Mental Healthcare Act, 2017, sections 85 to 99"],
    [7, "Certificates a psychiatrist signs", "Fitness, sickness, disability and leave certificates carry legal weight. Most residents learn them by copying.", ["List the certificates your department issues", "Draft a fitness certificate and a disability assessment for one case", "Agree what you must never certify"], "RPwD Act 2016; your institution's certificate formats"],
    [9, "Discharge on request and leaving against advice", "Families often ask to take patients home early. The rules differ for adults with capacity, adults without it, and minors.", ["Role-play a family asking for discharge", "Document capacity, risk and the advice given", "Discuss minors under the Mental Healthcare Act"], "Mental Healthcare Act, 2017"],
    [11, "Breaking a diagnosis to a family", "Families remember how they were told.", ["Demonstrate a structured approach such as SPIKES", "Role-play telling a family about schizophrenia, and about dementia", "Debrief: what made it easier or harder?"], "Baile WF, et al. SPIKES: a six-step protocol for delivering bad news. Oncologist 2000;5:302-11"],
    [13, "Medico-legal basics: records, summons and evidence", "Every psychiatrist is called to court sooner or later. Your notes are your evidence.", ["Review what makes notes defensible", "Walk through answering a summons", "Practise calm answers to cross-examination questions"], "Your institution's medico-legal policy; forensic chapters of the New Oxford Textbook of Psychiatry"],
    [15, "The suicidal patient on the ward", "Observation levels, documentation and handovers save lives.", ["Write a risk formulation for a current inpatient", "Agree what each observation level means in your ward", "Practise a handover that carries risk information"], "NICE NG225"],
    [17, "Restraint within the law, and why seclusion is not allowed", "Restraint is sometimes necessary and always risky. The Mental Healthcare Act sets the rules.", ["Read section 97 together", "Review your restraint documentation", "Discuss alternatives and how to debrief afterwards"], "Mental Healthcare Act, 2017, section 97"],
    [19, "Prescribing safely", "Most harm from psychiatric drugs is predictable: interactions, missed monitoring and unclear prescriptions.", ["Audit ten prescriptions for dose, interactions and monitoring", "Set up a lithium and clozapine monitoring checklist", "Write a prescription a family can follow at home"], "Maudsley Prescribing Guidelines"],
    [21, "Making a poster people read", "A poster counts towards exam eligibility under PGMER-2023, and a good one starts conversations.", ["Critique three past posters", "Build a layout around one message", "Rehearse a two-minute walk-through"], "Thesis to paper, in the Thesis Navigator"],
    [23, "Writing an abstract and a letter to the editor", "Both are short, both are judged quickly, and both can be published.", ["Write a 250-word structured abstract of your thesis", "Draft a 500-word letter on a recent paper", "Swap and edit each other's drafts"], "ICMJE recommendations; the journal's instructions for authors"],
    [25, "Presenting at a conference and handling questions", "A podium talk counts towards exam eligibility. The questions decide how a talk is remembered.", ["Give ten-minute talks with a strict chair", "Each speaker answers three hard questions", "Feedback on slides and timing"], ""],
    [27, "Working with your guide", "Most thesis problems are communication problems.", ["Agree a meeting rhythm and a shared progress note", "Practise raising a disagreement respectfully", "Plan what to do when your guide is not available"], "The Thesis Navigator"],
    [29, "Teaching undergraduates and interns", "Residents teach every day. The NMC curriculum expects it.", ["Plan a 20-minute bedside teaching session", "Use one question that makes students think", "Ask a student for feedback", "Try the one-minute preceptor with an intern, and record the session in your teaching log (Teaching as a resident, in this room)"], "NMC MD Psychiatry curriculum: teaching undergraduates and interns; Teaching as a resident, in the Seminar hall"],
    [31, "Looking after yourself in residency", "Long hours, night duty and patients' distress add up. Asking for help is a skill.", ["Know the three features of burnout in ICD-11: exhaustion, distance or cynicism about the job, and reduced effectiveness at work. ICD-11 treats it as an occupational phenomenon, not a medical condition", "Map your own early warning signs, and tell one person what they are", "Plan sleep, and one activity you protect, around your duties", "Ask for what protects you: an orientation, regular supervision, limits on duty hours and time to rest; and build support among peers and seniors", "Know where to get confidential help, inside and outside your department: see When the training is the hard part, on the Seen today page"], "World Health Organization: burn-out as an occupational phenomenon in ICD-11 (2019); Deshpande S, Dealing with burnout in psychiatry residency, in Perspectives in Psychiatry Training"],
    [33, "The long case under exam conditions", "Practice under real timing changes performance more than any amount of reading.", ["Work up a full long case with the Case Studio timer", "Examiners score it with the mock exam rubric", "Written feedback within the week"], "Case Studio"],
    [35, "The viva: thinking aloud under pressure", "Examiners test reasoning as much as recall.", ["Rapid viva rounds by topic", "Practise saying 'I am not sure, and here is how I would find out'", "Spotters: drugs, instruments and rating scales"], "Past Paper Atlas; Case Studio"]
  ].map(function (x, i) { return { id: 'k' + (i + 1), m: x[0], t: x[1], w: x[2], d: x[3], r: x[4] }; });

  var SYLLABUS = ["Functional and behavioural neuroanatomy", "Neurophysiology and neurochemistry", "Neuroimaging", "Electrophysiology (EEG, chronobiology)", "Psychoneuroendocrinology", "Neurogenetic disorders", "Classification in psychiatry", "Personality theory and personality disorders", "Child and adult abuse and neglect", "Adjustment disorder", "Anxiety disorders", "Case presentation: history, neurological and mental status examination", "Child psychiatry", "Community psychiatry", "Consultation-liaison psychiatry", "Culture-bound syndromes", "Dissociative disorders", "Eating disorders", "ECT", "Psychiatric emergencies", "Emotional intelligence", "Ethics in psychiatry", "Factitious disorders", "Forensic and legal psychiatry", "Impulse-control disorders", "Learning theories", "Memory", "Intellectual disability", "Miscellaneous conditions", "Mood disorders", "Movement disorders, including medication-induced", "Organic psychiatry", "Neuropsychology", "Premenstrual dysphoric disorder", "Postpartum psychiatric disorders", "Psychodynamics", "Clinical psychology", "Psychometry and psychodiagnostics", "Psychopharmacology", "Psychosis", "Psychosomatic disorders", "Psychotherapy", "Sexual and gender identity disorders", "Sleep disorders", "Somatoform disorders", "Statistics and research methodology", "Stress-related disorders", "Stupor", "Substance-related disorders", "Suicide: management and medico-legal aspects", "Transcultural psychiatry", "Rehabilitation", "Geriatric psychiatry"];

  window.DWW_DATA = {
    papers: { I: 'Paper I: Basic sciences as related to psychiatry', II: 'Paper II: Clinical psychiatry', III: 'Paper III: Psychiatric theory and psychiatric specialties', IV: 'Paper IV: Neurology and general medicine as related to psychiatry' },
    abbr: "K&S CTP: Kaplan and Sadock's Comprehensive Textbook of Psychiatry. IPS CPG: Indian Psychiatric Society Clinical Practice Guidelines (Indian J Psychiatry supplements). ICD-11 CDDR: WHO Clinical Descriptions and Diagnostic Requirements for ICD-11. MHCA: Mental Healthcare Act. RPwD: Rights of Persons with Disabilities. Use the latest editions of textbooks.",
    seminars: S, journals: J, cases: C, skills: K, syllabus: SYLLABUS
  };
})();
/* ---- INSERTS33 begin: added in PG 0.33 and Faculty 0.25. Nine ten-minute exercises for seminars that a course of 24 months reaches,
   each drawing on a seminar that it does not reach. host: [the later seminar, what to do in the room, what to listen for].
   Invented situations only. Not yet checked by a teacher. ---- */
(function () {
  var X = window.DWW_DATA; if (!X) return;
  X.inserts = {
    s1: ['s79', 'Take one question from today\'s interview, such as how the trouble began. One resident asks it of another directly. Then the same question goes through a third resident, who interprets it into another language the group shares. Ask the room which part of the meaning may have changed on the way, and how they would check that with the person.', 'a way of checking that blames neither the interpreter nor the family.'],
    s17: ['s77', 'An invented family asks to be told everything their adult relative has said on the ward. One resident names the interests that pull against each other, who must be asked before anything is shared, and what is still not known. Nobody offers an answer until all three have been said.', 'the person\'s own wishes named first, and uncertainty said aloud.'],
    s21: ['s80', 'Read out two invented descriptions of something done again and again: checking the gas before leaving the house, and pulling at hair while studying. Each resident writes one question that would tell apart the urge the person feels, the relief or reward they expect, and the consequence they fear. Compare the questions, not the diagnoses.', 'questions about what the person experiences before the act, rather than counts of how often.'],
    s22: ['s83', 'Set two invented first disclosures side by side: a child of nine tells a ward nurse that someone at home hurts her, and a woman of thirty says that her husband hits her. Rehearse only the first thing the resident says in each. Then name who in your hospital must be told. The teacher states the steps that the law requires: this exercise does not state them.', 'being believed and being safe put first, no promise of secrecy that cannot be kept, and no pressing for detail.'],
    s23: ['s78', 'Take the person discussed in today\'s seminar. Ask three things in turn: what the person calls what happens to them, how their family or community explains it, and what would make help acceptable. Then each resident rewrites one sentence of the formulation so that it carries the answers.', 'the person\'s own words kept in the sentence.'],
    s24: ['s81', 'Put two invented people side by side: one whose symptoms the team cannot yet explain, and one who has stopped coming to appointments since a bereavement. Write a neutral note of two lines for each. Strike out every word that guesses at a motive.', 'a note of what was seen and said, with no word that passes judgement on why.'],
    s25: ['s82', 'An invented man on a medical ward has not spoken or moved since morning. Ask three things: what has actually been observed, what is not yet known, and which single finding would make you call a senior at once. No diagnosis is named until all three are answered. The case conference on catatonia takes this further.', 'observations before labels, and a named reason to call a senior.'],
    s50: ['s84', 'Sketch on the board one proposed pathway from an endocrine or immune change to a mental symptom. Then name one confounder, and one claim that the evidence does not justify for a particular person.', 'the gap between what was found in a group and what can be said of one patient.'],
    s61: ['s88', 'In a role play, the person gives one irritating reply, such as "You doctors only write, you never listen." Stop there. The resident notices what they felt, saying it aloud only if they wish, and then says their next line again with no blame in it. Nothing is written down.', 'a next line that stays with the person\'s complaint.']
  };
  X.insertNote = 'Written for teaching, and not yet checked by a teacher. A ten-minute insert does not complete the later seminar, and the syllabus map does not count it: credit only what was discussed.';
})();
/* ---- INSERTS33 end ---- */
/* ---- SAFE40 begin: PG 0.40 and Faculty 0.32, 29 December 2026 ----
   An outside review of the live sites found that every skills session ended with one line, "Watch one resident do it with a real patient within the fortnight",
   whatever the skill, and that the seminar on abuse and neglect promised that nobody would be called on and then called on everybody.
   Both editions now read the same two things from here: which subjects are taught with the right to pass throughout, and how each of the eighteen skills is checked.
   Written by the builder on 29 December 2026. Not yet checked by a teacher. */
(function () {
  var X = window.DWW_DATA; if (!X) return;
  X.sens = function (t) { return /abuse|neglect|suicid|self-harm|trauma|bereave/i.test(String(t || '')); };
  X.sensLine = 'This subject can be close to home. The case is invented. You may answer, write for yourself, watch, pass or step out, and nobody will ask why. Nobody is asked about their own life.';
  X.kNote = 'How this skill is checked was written for it on 29 December 2026, and has not yet been checked by a teacher.';
  X.kDefault = 'Agree with a second teacher how this skill will be checked. Unless you both decide otherwise, use an invented case and not a patient.';
  X.kplan = {
    k1: { check: 'At the next ward round or case conference, time one resident presenting a patient who is already under their care, and give feedback with the presenter rubric. Do not arrange a patient for this.' },
    k2: { demo: 'Show one summary with every identifier removed, and say aloud what each part is for and who reads it.',
      check: 'Read one discharge summary that the resident writes in the ordinary course of work this fortnight. Ask one question: could the next doctor act on it without telephoning the ward? Give feedback on that one summary.' },
    k3: { demo: 'Walk through one independent and one supported admission with blank forms and an invented person. Read each section aloud before you explain it.',
      check: 'Give each resident an invented admission: an adult who asks to come in, an adult who cannot decide, and a minor. Each says which section applies, who applies, who examines and who must be told, and then checks the answer against the Act itself, not from memory.' },
    k4: { before: 'Write two fictional draft certificates, one of which claims more than its writer could know.', demo: 'Show one fictional certificate that claims too much, and mark what its writer could not have known.', prac: 'Work on fictional drafts, in pairs or threes: ',
      pgprac: 'Work on fictional drafts, in pairs or threes',
      check: 'Give each resident a fictional draft certificate. They mark every statement the writer could not certify from their own examination, and say what they would never sign. No certificate about a real person is written for this session.' },
    k5: { check: 'Repeat the role-play a fortnight later with a different invented family: an adult who can decide, an adult who cannot, and a minor. Read the resident\'s note of the role-play for capacity, risk and the advice given.' },
    k6: { check: 'When a resident next has to tell a family a diagnosis in the ordinary course of care, sit in if the patient and the family agree, and give feedback afterwards in private. Do not arrange a family for this. If no such moment comes within a month, repeat the role-play with a new invented family.' },
    k7: { demo: 'Take one invented set of notes and answer two cross-examination questions on it yourself, staying within what the notes show.',
      check: 'Each resident answers three cross-examination questions on an invented set of notes. Listen for answers that stay within what was written, and for "I do not know" said when it is true.' },
    k8: { demo: 'Demonstrate one handover of an invented inpatient at a change of shift: the level of observation, what changed today, and who is to be called and when.',
      prac: 'Work in pairs or threes. Anyone may watch instead of taking a part, and nobody is asked about their own life: ', pgprac: 'Practice in pairs or threes. Anyone may watch instead of taking a part',
      check: 'A simulated handover a fortnight later, with a different invented inpatient. Listen for the level of observation, what changed today, and who is to be called and when. How residents assess the risk of real patients is reviewed in ordinary supervision. It is not set as a test for this session.' },
    k9: { before: 'Prepare one invented incident and a mock record, or bring the ward\'s blank restraint record. No patient\'s file is used.', demo: 'Read section 97 of the Mental Healthcare Act aloud together. Nothing is demonstrated on a person.', pgdemo: 'Section 97 of the Mental Healthcare Act, read aloud together. Nothing is demonstrated on a person',
      prac: 'Work on paper, in pairs or threes. Nobody is held or restrained in this session, in practice or in play: ', pgprac: 'Work on paper, in pairs or threes: an invented incident and a mock record. Nobody is held or restrained, in practice or in play',
      pg: 'Nothing in this hour is practised on a person. The work is on paper: the section, an invented incident and a mock record.',
      check: 'Use an invented incident and a mock record. Each resident says when restraint would not be allowed, what was tried first, who authorised it, how the person was watched, what was written and when, who was told, and how it was reviewed afterwards with the person and with the staff. Judge the reasoning and the record. Do not arrange a patient, or wait for one, to complete this.' },
    k10: { demo: 'Take one invented prescription and check it aloud: the dose, an interaction, the monitoring, and whether a family could follow it.',
      check: 'Each resident writes a prescription for an invented patient in words a family could follow, and a second resident checks it against your formulary. The audit of real prescriptions follows your hospital\'s rule for audits, and is not a test of any one resident.' },
    k11: { demo: 'Put one past poster on the screen for ten seconds, take it away, and ask the room what it found.',
      pg: 'Before you print, try the ten-second and thirty-second tests in A poster and an oral paper, under Conferences in this room.',
      check: 'The thirty-second test. Show the draft to a colleague who has not seen it. After thirty seconds, cover it and ask what the main finding was. If they cannot say, the poster is not ready.' },
    k12: { demo: 'Show one structured abstract and cut it by a third in front of the group, saying why each cut is safe.',
      check: 'Someone outside the project reads each resident\'s 250-word abstract and says back the question, the method and the main result. If they cannot, it is rewritten.' },
    k13: { check: 'Each resident gives the talk to the department before the conference, with a strict chair, and answers three questions. Feedback on time and slides the same day.' },
    k14: { demo: 'Show one shared progress note from an invented thesis: what was agreed, who does what, and by when.',
      prac: 'Work in pairs or threes on invented examples. Nobody is asked to describe a disagreement with their own guide in front of the group: ', pgprac: 'Invented examples, in pairs or threes. Nobody describes their own guide',
      check: 'After the next real meeting with their guide, each resident can show a progress note of what was agreed, who does what, and by when. What it says stays between the resident and the guide.' },
    k15: { check: 'A teacher or senior resident watches one short teaching session, with the students told that the resident is being observed, and gives feedback the same day.' },
    k16: { priv: 1, before: 'Find out, and write down, where confidential help can be reached inside and outside the department, so that you can say it in the first minute.', room: 'Arrange the room so that a person can sit alone.', demo: 'Say where confidential help can be found, inside and outside the department, and that nothing said or written in this hour goes on anyone\'s record.', pgdemo: 'Where confidential help is, inside and outside the department',
      prac: 'Each person works alone, or with one person they choose. Nothing is collected, shown or read out: ', pgprac: 'On your own, or with one person you choose. Nothing is collected, shown or read out',
      pg: 'What you write in this hour is yours. Nobody collects it, and nobody asks to see it.',
      check: 'Nothing is checked, and nobody is asked for evidence of how they are. By the end each resident knows where confidential help is and how to reach it, and may keep the rest to themselves.' },
    k17: { demo: 'A teacher or senior resident talks through how they would use the first fifteen minutes of a long case.',
      check: 'A full mock long case within the term, under examination timing, scored with the mock exam rubric, with written feedback within the week. The patient is someone who has agreed to help with teaching and has been told they may stop at any time.' },
    k18: { check: 'A second viva round a fortnight later, on other topics. Listen for reasoning said aloud, and for "I am not sure, and here is how I would find out" used when it is true.' }
  };
  /* four lines of what the residents do, reworded so that the list agrees with the plan beside it: nothing here needs a patient's file, and nothing personal is asked for */
  var SWAP = { k4: ['Draft a fitness certificate and a disability assessment for one case', 'Draft a fitness certificate and a disability assessment for one invented case'],
    k8: ['Write a risk formulation for a current inpatient', 'Write a risk formulation for an invented inpatient'],
    k9: ['Review your restraint documentation', 'Go through the ward\'s blank restraint record, or a mock one, line by line'],
    k16: ['Map your own early warning signs, and tell one person what they are', 'Map your own early warning signs, for yourself. Telling one person you trust is your choice'] };
  (X.skills || []).forEach(function (k) { var w = SWAP[k.id]; if (!w) return; k.d = k.d.map(function (t) { return t === w[0] ? w[1] : t; }); });
})();
/* ---- SAFE40 end ---- */
