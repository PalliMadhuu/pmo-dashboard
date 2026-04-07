/*
  # Update Resource Names to Realistic Names

  1. Changes
    - Updates all resource names from generic patterns (e.g., "AI Specialist 1") to realistic person names
    - Maintains the practice area distribution
    - Updates email addresses to match new names

  2. Details
    - Azure Apps resources get professional names
    - AI resources get professional names
    - Data resources get professional names
    - Open Source resources get professional names
    - QA resources get professional names
    - General resources get professional names
*/

-- Update Azure Apps resources (EMP1001-1045)
UPDATE resources_extended SET 
  name = 'Sarah Mitchell',
  email = 'sarah.mitchell@company.com'
WHERE emp_id = 'EMP1001';

UPDATE resources_extended SET 
  name = 'Michael Chen',
  email = 'michael.chen@company.com'
WHERE emp_id = 'EMP1002';

UPDATE resources_extended SET 
  name = 'Emily Rodriguez',
  email = 'emily.rodriguez@company.com'
WHERE emp_id = 'EMP1003';

UPDATE resources_extended SET 
  name = 'David Thompson',
  email = 'david.thompson@company.com'
WHERE emp_id = 'EMP1004';

UPDATE resources_extended SET 
  name = 'Jessica Wang',
  email = 'jessica.wang@company.com'
WHERE emp_id = 'EMP1005';

UPDATE resources_extended SET 
  name = 'James Anderson',
  email = 'james.anderson@company.com'
WHERE emp_id = 'EMP1006';

UPDATE resources_extended SET 
  name = 'Rachel Martinez',
  email = 'rachel.martinez@company.com'
WHERE emp_id = 'EMP1007';

UPDATE resources_extended SET 
  name = 'Christopher Lee',
  email = 'christopher.lee@company.com'
WHERE emp_id = 'EMP1008';

UPDATE resources_extended SET 
  name = 'Amanda Taylor',
  email = 'amanda.taylor@company.com'
WHERE emp_id = 'EMP1009';

UPDATE resources_extended SET 
  name = 'Daniel Kim',
  email = 'daniel.kim@company.com'
WHERE emp_id = 'EMP1010';

UPDATE resources_extended SET 
  name = 'Lauren Davis',
  email = 'lauren.davis@company.com'
WHERE emp_id = 'EMP1011';

UPDATE resources_extended SET 
  name = 'Matthew Wilson',
  email = 'matthew.wilson@company.com'
WHERE emp_id = 'EMP1012';

UPDATE resources_extended SET 
  name = 'Nicole Brown',
  email = 'nicole.brown@company.com'
WHERE emp_id = 'EMP1013';

UPDATE resources_extended SET 
  name = 'Ryan Garcia',
  email = 'ryan.garcia@company.com'
WHERE emp_id = 'EMP1014';

UPDATE resources_extended SET 
  name = 'Stephanie Johnson',
  email = 'stephanie.johnson@company.com'
WHERE emp_id = 'EMP1015';

UPDATE resources_extended SET 
  name = 'Kevin Patel',
  email = 'kevin.patel@company.com'
WHERE emp_id = 'EMP1016';

UPDATE resources_extended SET 
  name = 'Michelle Santos',
  email = 'michelle.santos@company.com'
WHERE emp_id = 'EMP1017';

UPDATE resources_extended SET 
  name = 'Brandon Moore',
  email = 'brandon.moore@company.com'
WHERE emp_id = 'EMP1018';

UPDATE resources_extended SET 
  name = 'Jennifer Liu',
  email = 'jennifer.liu@company.com'
WHERE emp_id = 'EMP1019';

UPDATE resources_extended SET 
  name = 'Andrew Jackson',
  email = 'andrew.jackson@company.com'
WHERE emp_id = 'EMP1020';

UPDATE resources_extended SET 
  name = 'Samantha White',
  email = 'samantha.white@company.com'
WHERE emp_id = 'EMP1021';

UPDATE resources_extended SET 
  name = 'Justin Harris',
  email = 'justin.harris@company.com'
WHERE emp_id = 'EMP1022';

UPDATE resources_extended SET 
  name = 'Ashley Thompson',
  email = 'ashley.thompson@company.com'
WHERE emp_id = 'EMP1023';

UPDATE resources_extended SET 
  name = 'Tyler Martin',
  email = 'tyler.martin@company.com'
WHERE emp_id = 'EMP1024';

UPDATE resources_extended SET 
  name = 'Rebecca Clark',
  email = 'rebecca.clark@company.com'
WHERE emp_id = 'EMP1025';

UPDATE resources_extended SET 
  name = 'Nathan Young',
  email = 'nathan.young@company.com'
WHERE emp_id = 'EMP1026';

UPDATE resources_extended SET 
  name = 'Megan Walker',
  email = 'megan.walker@company.com'
WHERE emp_id = 'EMP1027';

UPDATE resources_extended SET 
  name = 'Eric Allen',
  email = 'eric.allen@company.com'
WHERE emp_id = 'EMP1028';

UPDATE resources_extended SET 
  name = 'Christina King',
  email = 'christina.king@company.com'
WHERE emp_id = 'EMP1029';

UPDATE resources_extended SET 
  name = 'Steven Wright',
  email = 'steven.wright@company.com'
WHERE emp_id = 'EMP1030';

UPDATE resources_extended SET 
  name = 'Diana Lopez',
  email = 'diana.lopez@company.com'
WHERE emp_id = 'EMP1031';

UPDATE resources_extended SET 
  name = 'Brian Hill',
  email = 'brian.hill@company.com'
WHERE emp_id = 'EMP1032';

UPDATE resources_extended SET 
  name = 'Melissa Scott',
  email = 'melissa.scott@company.com'
WHERE emp_id = 'EMP1033';

UPDATE resources_extended SET 
  name = 'Jacob Green',
  email = 'jacob.green@company.com'
WHERE emp_id = 'EMP1034';

UPDATE resources_extended SET 
  name = 'Katherine Adams',
  email = 'katherine.adams@company.com'
WHERE emp_id = 'EMP1035';

UPDATE resources_extended SET 
  name = 'Timothy Baker',
  email = 'timothy.baker@company.com'
WHERE emp_id = 'EMP1036';

UPDATE resources_extended SET 
  name = 'Amy Nelson',
  email = 'amy.nelson@company.com'
WHERE emp_id = 'EMP1037';

UPDATE resources_extended SET 
  name = 'Patrick Rivera',
  email = 'patrick.rivera@company.com'
WHERE emp_id = 'EMP1038';

UPDATE resources_extended SET 
  name = 'Angela Campbell',
  email = 'angela.campbell@company.com'
WHERE emp_id = 'EMP1039';

UPDATE resources_extended SET 
  name = 'Mark Mitchell',
  email = 'mark.mitchell@company.com'
WHERE emp_id = 'EMP1040';

UPDATE resources_extended SET 
  name = 'Laura Roberts',
  email = 'laura.roberts@company.com'
WHERE emp_id = 'EMP1041';

UPDATE resources_extended SET 
  name = 'Jason Turner',
  email = 'jason.turner@company.com'
WHERE emp_id = 'EMP1042';

UPDATE resources_extended SET 
  name = 'Kimberly Phillips',
  email = 'kimberly.phillips@company.com'
WHERE emp_id = 'EMP1043';

UPDATE resources_extended SET 
  name = 'Gregory Evans',
  email = 'gregory.evans@company.com'
WHERE emp_id = 'EMP1044';

UPDATE resources_extended SET 
  name = 'Victoria Edwards',
  email = 'victoria.edwards@company.com'
WHERE emp_id = 'EMP1045';

-- Update AI resources (EMP2001-2032)
UPDATE resources_extended SET 
  name = 'Olivia Anderson',
  email = 'olivia.anderson@company.com'
WHERE emp_id = 'EMP2001';

UPDATE resources_extended SET 
  name = 'Ethan Martinez',
  email = 'ethan.martinez@company.com'
WHERE emp_id = 'EMP2002';

UPDATE resources_extended SET 
  name = 'Sophia Collins',
  email = 'sophia.collins@company.com'
WHERE emp_id = 'EMP2003';

UPDATE resources_extended SET 
  name = 'Noah Stewart',
  email = 'noah.stewart@company.com'
WHERE emp_id = 'EMP2004';

UPDATE resources_extended SET 
  name = 'Isabella Morris',
  email = 'isabella.morris@company.com'
WHERE emp_id = 'EMP2005';

UPDATE resources_extended SET 
  name = 'Liam Rogers',
  email = 'liam.rogers@company.com'
WHERE emp_id = 'EMP2006';

UPDATE resources_extended SET 
  name = 'Emma Reed',
  email = 'emma.reed@company.com'
WHERE emp_id = 'EMP2007';

UPDATE resources_extended SET 
  name = 'Mason Cook',
  email = 'mason.cook@company.com'
WHERE emp_id = 'EMP2008';

UPDATE resources_extended SET 
  name = 'Ava Morgan',
  email = 'ava.morgan@company.com'
WHERE emp_id = 'EMP2009';

UPDATE resources_extended SET 
  name = 'Lucas Bell',
  email = 'lucas.bell@company.com'
WHERE emp_id = 'EMP2010';

UPDATE resources_extended SET 
  name = 'Mia Murphy',
  email = 'mia.murphy@company.com'
WHERE emp_id = 'EMP2011';

UPDATE resources_extended SET 
  name = 'Alexander Bailey',
  email = 'alexander.bailey@company.com'
WHERE emp_id = 'EMP2012';

UPDATE resources_extended SET 
  name = 'Charlotte Rivera',
  email = 'charlotte.rivera@company.com'
WHERE emp_id = 'EMP2013';

UPDATE resources_extended SET 
  name = 'Elijah Cooper',
  email = 'elijah.cooper@company.com'
WHERE emp_id = 'EMP2014';

UPDATE resources_extended SET 
  name = 'Amelia Richardson',
  email = 'amelia.richardson@company.com'
WHERE emp_id = 'EMP2015';

UPDATE resources_extended SET 
  name = 'Benjamin Cox',
  email = 'benjamin.cox@company.com'
WHERE emp_id = 'EMP2016';

UPDATE resources_extended SET 
  name = 'Harper Howard',
  email = 'harper.howard@company.com'
WHERE emp_id = 'EMP2017';

UPDATE resources_extended SET 
  name = 'Logan Ward',
  email = 'logan.ward@company.com'
WHERE emp_id = 'EMP2018';

UPDATE resources_extended SET 
  name = 'Evelyn Torres',
  email = 'evelyn.torres@company.com'
WHERE emp_id = 'EMP2019';

UPDATE resources_extended SET 
  name = 'Sebastian Peterson',
  email = 'sebastian.peterson@company.com'
WHERE emp_id = 'EMP2020';

UPDATE resources_extended SET 
  name = 'Abigail Gray',
  email = 'abigail.gray@company.com'
WHERE emp_id = 'EMP2021';

UPDATE resources_extended SET 
  name = 'Henry Ramirez',
  email = 'henry.ramirez@company.com'
WHERE emp_id = 'EMP2022';

UPDATE resources_extended SET 
  name = 'Emily James',
  email = 'emily.james@company.com'
WHERE emp_id = 'EMP2023';

UPDATE resources_extended SET 
  name = 'Jackson Watson',
  email = 'jackson.watson@company.com'
WHERE emp_id = 'EMP2024';

UPDATE resources_extended SET 
  name = 'Sofia Brooks',
  email = 'sofia.brooks@company.com'
WHERE emp_id = 'EMP2025';

UPDATE resources_extended SET 
  name = 'Aiden Kelly',
  email = 'aiden.kelly@company.com'
WHERE emp_id = 'EMP2026';

UPDATE resources_extended SET 
  name = 'Grace Sanders',
  email = 'grace.sanders@company.com'
WHERE emp_id = 'EMP2027';

UPDATE resources_extended SET 
  name = 'Carter Price',
  email = 'carter.price@company.com'
WHERE emp_id = 'EMP2028';

UPDATE resources_extended SET 
  name = 'Chloe Bennett',
  email = 'chloe.bennett@company.com'
WHERE emp_id = 'EMP2029';

UPDATE resources_extended SET 
  name = 'Owen Wood',
  email = 'owen.wood@company.com'
WHERE emp_id = 'EMP2030';

UPDATE resources_extended SET 
  name = 'Lily Barnes',
  email = 'lily.barnes@company.com'
WHERE emp_id = 'EMP2031';

UPDATE resources_extended SET 
  name = 'Wyatt Ross',
  email = 'wyatt.ross@company.com'
WHERE emp_id = 'EMP2032';

-- Update Data resources (EMP3001-3028)
UPDATE resources_extended SET 
  name = 'Zoe Henderson',
  email = 'zoe.henderson@company.com'
WHERE emp_id = 'EMP3001';

UPDATE resources_extended SET 
  name = 'Jack Coleman',
  email = 'jack.coleman@company.com'
WHERE emp_id = 'EMP3002';

UPDATE resources_extended SET 
  name = 'Hannah Jenkins',
  email = 'hannah.jenkins@company.com'
WHERE emp_id = 'EMP3003';

UPDATE resources_extended SET 
  name = 'Luke Perry',
  email = 'luke.perry@company.com'
WHERE emp_id = 'EMP3004';

UPDATE resources_extended SET 
  name = 'Natalie Powell',
  email = 'natalie.powell@company.com'
WHERE emp_id = 'EMP3005';

UPDATE resources_extended SET 
  name = 'Gabriel Long',
  email = 'gabriel.long@company.com'
WHERE emp_id = 'EMP3006';

UPDATE resources_extended SET 
  name = 'Addison Patterson',
  email = 'addison.patterson@company.com'
WHERE emp_id = 'EMP3007';

UPDATE resources_extended SET 
  name = 'Julian Hughes',
  email = 'julian.hughes@company.com'
WHERE emp_id = 'EMP3008';

UPDATE resources_extended SET 
  name = 'Aria Flores',
  email = 'aria.flores@company.com'
WHERE emp_id = 'EMP3009';

UPDATE resources_extended SET 
  name = 'Isaac Washington',
  email = 'isaac.washington@company.com'
WHERE emp_id = 'EMP3010';

UPDATE resources_extended SET 
  name = 'Layla Butler',
  email = 'layla.butler@company.com'
WHERE emp_id = 'EMP3011';

UPDATE resources_extended SET 
  name = 'Jayden Simmons',
  email = 'jayden.simmons@company.com'
WHERE emp_id = 'EMP3012';

UPDATE resources_extended SET 
  name = 'Ella Foster',
  email = 'ella.foster@company.com'
WHERE emp_id = 'EMP3013';

UPDATE resources_extended SET 
  name = 'Nathan Gonzales',
  email = 'nathan.gonzales@company.com'
WHERE emp_id = 'EMP3014';

UPDATE resources_extended SET 
  name = 'Scarlett Bryant',
  email = 'scarlett.bryant@company.com'
WHERE emp_id = 'EMP3015';

UPDATE resources_extended SET 
  name = 'Dylan Russell',
  email = 'dylan.russell@company.com'
WHERE emp_id = 'EMP3016';

UPDATE resources_extended SET 
  name = 'Avery Griffin',
  email = 'avery.griffin@company.com'
WHERE emp_id = 'EMP3017';

UPDATE resources_extended SET 
  name = 'Connor Diaz',
  email = 'connor.diaz@company.com'
WHERE emp_id = 'EMP3018';

UPDATE resources_extended SET 
  name = 'Madison Hayes',
  email = 'madison.hayes@company.com'
WHERE emp_id = 'EMP3019';

UPDATE resources_extended SET 
  name = 'Caleb Myers',
  email = 'caleb.myers@company.com'
WHERE emp_id = 'EMP3020';

UPDATE resources_extended SET 
  name = 'Penelope Ford',
  email = 'penelope.ford@company.com'
WHERE emp_id = 'EMP3021';

UPDATE resources_extended SET 
  name = 'Ryan Hamilton',
  email = 'ryan.hamilton@company.com'
WHERE emp_id = 'EMP3022';

UPDATE resources_extended SET 
  name = 'Riley Graham',
  email = 'riley.graham@company.com'
WHERE emp_id = 'EMP3023';

UPDATE resources_extended SET 
  name = 'Hunter Sullivan',
  email = 'hunter.sullivan@company.com'
WHERE emp_id = 'EMP3024';

UPDATE resources_extended SET 
  name = 'Brooklyn Wallace',
  email = 'brooklyn.wallace@company.com'
WHERE emp_id = 'EMP3025';

UPDATE resources_extended SET 
  name = 'Christian Woods',
  email = 'christian.woods@company.com'
WHERE emp_id = 'EMP3026';

UPDATE resources_extended SET 
  name = 'Aubrey Cole',
  email = 'aubrey.cole@company.com'
WHERE emp_id = 'EMP3027';

UPDATE resources_extended SET 
  name = 'Jaxon West',
  email = 'jaxon.west@company.com'
WHERE emp_id = 'EMP3028';

-- Update Open Source resources (EMP4001-4051)
UPDATE resources_extended SET 
  name = 'Bella Jordan',
  email = 'bella.jordan@company.com'
WHERE emp_id = 'EMP4001';

UPDATE resources_extended SET 
  name = 'Landon Owens',
  email = 'landon.owens@company.com'
WHERE emp_id = 'EMP4002';

UPDATE resources_extended SET 
  name = 'Claire Reynolds',
  email = 'claire.reynolds@company.com'
WHERE emp_id = 'EMP4003';

UPDATE resources_extended SET 
  name = 'Austin Fisher',
  email = 'austin.fisher@company.com'
WHERE emp_id = 'EMP4004';

UPDATE resources_extended SET 
  name = 'Skylar Ellis',
  email = 'skylar.ellis@company.com'
WHERE emp_id = 'EMP4005';

UPDATE resources_extended SET 
  name = 'Colton Harper',
  email = 'colton.harper@company.com'
WHERE emp_id = 'EMP4006';

UPDATE resources_extended SET 
  name = 'Violet Mason',
  email = 'violet.mason@company.com'
WHERE emp_id = 'EMP4007';

UPDATE resources_extended SET 
  name = 'Dominic Dixon',
  email = 'dominic.dixon@company.com'
WHERE emp_id = 'EMP4008';

UPDATE resources_extended SET 
  name = 'Savannah Hunt',
  email = 'savannah.hunt@company.com'
WHERE emp_id = 'EMP4009';

UPDATE resources_extended SET 
  name = 'Easton Wells',
  email = 'easton.wells@company.com'
WHERE emp_id = 'EMP4010';

UPDATE resources_extended SET 
  name = 'Nora Sanders',
  email = 'nora.sanders@company.com'
WHERE emp_id = 'EMP4011';

UPDATE resources_extended SET 
  name = 'Bentley Holmes',
  email = 'bentley.holmes@company.com'
WHERE emp_id = 'EMP4012';

UPDATE resources_extended SET 
  name = 'Stella Burns',
  email = 'stella.burns@company.com'
WHERE emp_id = 'EMP4013';

UPDATE resources_extended SET 
  name = 'Chase Spencer',
  email = 'chase.spencer@company.com'
WHERE emp_id = 'EMP4014';

UPDATE resources_extended SET 
  name = 'Hazel Gardner',
  email = 'hazel.gardner@company.com'
WHERE emp_id = 'EMP4015';

UPDATE resources_extended SET 
  name = 'Parker Freeman',
  email = 'parker.freeman@company.com'
WHERE emp_id = 'EMP4016';

UPDATE resources_extended SET 
  name = 'Aurora Webb',
  email = 'aurora.webb@company.com'
WHERE emp_id = 'EMP4017';

UPDATE resources_extended SET 
  name = 'Tristan Simpson',
  email = 'tristan.simpson@company.com'
WHERE emp_id = 'EMP4018';

UPDATE resources_extended SET 
  name = 'Lucy Stevens',
  email = 'lucy.stevens@company.com'
WHERE emp_id = 'EMP4019';

UPDATE resources_extended SET 
  name = 'Adam Tucker',
  email = 'adam.tucker@company.com'
WHERE emp_id = 'EMP4020';

UPDATE resources_extended SET 
  name = 'Anna Porter',
  email = 'anna.porter@company.com'
WHERE emp_id = 'EMP4021';

UPDATE resources_extended SET 
  name = 'Xavier Hunter',
  email = 'xavier.hunter@company.com'
WHERE emp_id = 'EMP4022';

UPDATE resources_extended SET 
  name = 'Leah Hicks',
  email = 'leah.hicks@company.com'
WHERE emp_id = 'EMP4023';

UPDATE resources_extended SET 
  name = 'Cameron Crawford',
  email = 'cameron.crawford@company.com'
WHERE emp_id = 'EMP4024';

UPDATE resources_extended SET 
  name = 'Audrey Henry',
  email = 'audrey.henry@company.com'
WHERE emp_id = 'EMP4025';

UPDATE resources_extended SET 
  name = 'Jeremiah Boyd',
  email = 'jeremiah.boyd@company.com'
WHERE emp_id = 'EMP4026';

UPDATE resources_extended SET 
  name = 'Eleanor Mason',
  email = 'eleanor.mason@company.com'
WHERE emp_id = 'EMP4027';

UPDATE resources_extended SET 
  name = 'Maxwell Morales',
  email = 'maxwell.morales@company.com'
WHERE emp_id = 'EMP4028';

UPDATE resources_extended SET 
  name = 'Paisley Kennedy',
  email = 'paisley.kennedy@company.com'
WHERE emp_id = 'EMP4029';

UPDATE resources_extended SET 
  name = 'Hudson Warren',
  email = 'hudson.warren@company.com'
WHERE emp_id = 'EMP4030';

UPDATE resources_extended SET 
  name = 'Maya Dixon',
  email = 'maya.dixon@company.com'
WHERE emp_id = 'EMP4031';

UPDATE resources_extended SET 
  name = 'Eli Hart',
  email = 'eli.hart@company.com'
WHERE emp_id = 'EMP4032';

UPDATE resources_extended SET 
  name = 'Naomi Knight',
  email = 'naomi.knight@company.com'
WHERE emp_id = 'EMP4033';

UPDATE resources_extended SET 
  name = 'Wesley Fox',
  email = 'wesley.fox@company.com'
WHERE emp_id = 'EMP4034';

UPDATE resources_extended SET 
  name = 'Madelyn Stone',
  email = 'madelyn.stone@company.com'
WHERE emp_id = 'EMP4035';

UPDATE resources_extended SET 
  name = 'Gavin Reynolds',
  email = 'gavin.reynolds@company.com'
WHERE emp_id = 'EMP4036';

UPDATE resources_extended SET 
  name = 'Aaliyah Boyd',
  email = 'aaliyah.boyd@company.com'
WHERE emp_id = 'EMP4037';

UPDATE resources_extended SET 
  name = 'Nicholas Palmer',
  email = 'nicholas.palmer@company.com'
WHERE emp_id = 'EMP4038';

UPDATE resources_extended SET 
  name = 'Caroline Fuller',
  email = 'caroline.fuller@company.com'
WHERE emp_id = 'EMP4039';

UPDATE resources_extended SET 
  name = 'Ian Payne',
  email = 'ian.payne@company.com'
WHERE emp_id = 'EMP4040';

UPDATE resources_extended SET 
  name = 'Sarah Grant',
  email = 'sarah.grant@company.com'
WHERE emp_id = 'EMP4041';

UPDATE resources_extended SET 
  name = 'Leonardo Dunn',
  email = 'leonardo.dunn@company.com'
WHERE emp_id = 'EMP4042';

UPDATE resources_extended SET 
  name = 'Genesis Pierce',
  email = 'genesis.pierce@company.com'
WHERE emp_id = 'EMP4043';

UPDATE resources_extended SET 
  name = 'Aaron Mendoza',
  email = 'aaron.mendoza@company.com'
WHERE emp_id = 'EMP4044';

UPDATE resources_extended SET 
  name = 'Gianna Robertson',
  email = 'gianna.robertson@company.com'
WHERE emp_id = 'EMP4045';

UPDATE resources_extended SET 
  name = 'Miles Ferguson',
  email = 'miles.ferguson@company.com'
WHERE emp_id = 'EMP4046';

UPDATE resources_extended SET 
  name = 'Ariana Harvey',
  email = 'ariana.harvey@company.com'
WHERE emp_id = 'EMP4047';

UPDATE resources_extended SET 
  name = 'Zachary Carroll',
  email = 'zachary.carroll@company.com'
WHERE emp_id = 'EMP4048';

UPDATE resources_extended SET 
  name = 'Allison Lawson',
  email = 'allison.lawson@company.com'
WHERE emp_id = 'EMP4049';

UPDATE resources_extended SET 
  name = 'Silas Burton',
  email = 'silas.burton@company.com'
WHERE emp_id = 'EMP4050';

UPDATE resources_extended SET 
  name = 'Valentina Chapman',
  email = 'valentina.chapman@company.com'
WHERE emp_id = 'EMP4051';

-- Update QA resources (EMP5001-5019)
UPDATE resources_extended SET 
  name = 'Adrian Fields',
  email = 'adrian.fields@company.com'
WHERE emp_id = 'EMP5001';

UPDATE resources_extended SET 
  name = 'Kennedy Lynch',
  email = 'kennedy.lynch@company.com'
WHERE emp_id = 'EMP5002';

UPDATE resources_extended SET 
  name = 'Cooper Jimenez',
  email = 'cooper.jimenez@company.com'
WHERE emp_id = 'EMP5003';

UPDATE resources_extended SET 
  name = 'Emilia Pearson',
  email = 'emilia.pearson@company.com'
WHERE emp_id = 'EMP5004';

UPDATE resources_extended SET 
  name = 'Jordan Meyer',
  email = 'jordan.meyer@company.com'
WHERE emp_id = 'EMP5005';

UPDATE resources_extended SET 
  name = 'Nova Rhodes',
  email = 'nova.rhodes@company.com'
WHERE emp_id = 'EMP5006';

UPDATE resources_extended SET 
  name = 'Greyson Willis',
  email = 'greyson.willis@company.com'
WHERE emp_id = 'EMP5007';

UPDATE resources_extended SET 
  name = 'Willow Hudson',
  email = 'willow.hudson@company.com'
WHERE emp_id = 'EMP5008';

UPDATE resources_extended SET 
  name = 'Roman Hart',
  email = 'roman.hart@company.com'
WHERE emp_id = 'EMP5009';

UPDATE resources_extended SET 
  name = 'Elena Mcdonald',
  email = 'elena.mcdonald@company.com'
WHERE emp_id = 'EMP5010';

UPDATE resources_extended SET 
  name = 'Carson Knight',
  email = 'carson.knight@company.com'
WHERE emp_id = 'EMP5011';

UPDATE resources_extended SET 
  name = 'Kinsley Spencer',
  email = 'kinsley.spencer@company.com'
WHERE emp_id = 'EMP5012';

UPDATE resources_extended SET 
  name = 'Micah Graham',
  email = 'micah.graham@company.com'
WHERE emp_id = 'EMP5013';

UPDATE resources_extended SET 
  name = 'Ivy Holmes',
  email = 'ivy.holmes@company.com'
WHERE emp_id = 'EMP5014';

UPDATE resources_extended SET 
  name = 'Cole Ray',
  email = 'cole.ray@company.com'
WHERE emp_id = 'EMP5015';

UPDATE resources_extended SET 
  name = 'Athena Armstrong',
  email = 'athena.armstrong@company.com'
WHERE emp_id = 'EMP5016';

UPDATE resources_extended SET 
  name = 'Axel Bishop',
  email = 'axel.bishop@company.com'
WHERE emp_id = 'EMP5017';

UPDATE resources_extended SET 
  name = 'Julia Banks',
  email = 'julia.banks@company.com'
WHERE emp_id = 'EMP5018';

UPDATE resources_extended SET 
  name = 'Ezra Lloyd',
  email = 'ezra.lloyd@company.com'
WHERE emp_id = 'EMP5019';

-- Update General resources (EMP6001-6015)
UPDATE resources_extended SET 
  name = 'Piper Walsh',
  email = 'piper.walsh@company.com'
WHERE emp_id = 'EMP6001';

UPDATE resources_extended SET 
  name = 'Vincent Holland',
  email = 'vincent.holland@company.com'
WHERE emp_id = 'EMP6002';

UPDATE resources_extended SET 
  name = 'Ruby Hopkins',
  email = 'ruby.hopkins@company.com'
WHERE emp_id = 'EMP6003';

UPDATE resources_extended SET 
  name = 'Sawyer Owen',
  email = 'sawyer.owen@company.com'
WHERE emp_id = 'EMP6004';

UPDATE resources_extended SET 
  name = 'Serenity Wade',
  email = 'serenity.wade@company.com'
WHERE emp_id = 'EMP6005';

UPDATE resources_extended SET 
  name = 'Kai Harrison',
  email = 'kai.harrison@company.com'
WHERE emp_id = 'EMP6006';

UPDATE resources_extended SET 
  name = 'Alice Gilbert',
  email = 'alice.gilbert@company.com'
WHERE emp_id = 'EMP6007';

UPDATE resources_extended SET 
  name = 'Everett Garrett',
  email = 'everett.garrett@company.com'
WHERE emp_id = 'EMP6008';

UPDATE resources_extended SET 
  name = 'Iris Fleming',
  email = 'iris.fleming@company.com'
WHERE emp_id = 'EMP6009';

UPDATE resources_extended SET 
  name = 'Damian Reeves',
  email = 'damian.reeves@company.com'
WHERE emp_id = 'EMP6010';

UPDATE resources_extended SET 
  name = 'Jade Oliver',
  email = 'jade.oliver@company.com'
WHERE emp_id = 'EMP6011';

UPDATE resources_extended SET 
  name = 'Rowan Webb',
  email = 'rowan.webb@company.com'
WHERE emp_id = 'EMP6012';

UPDATE resources_extended SET 
  name = 'Melody Curtis',
  email = 'melody.curtis@company.com'
WHERE emp_id = 'EMP6013';

UPDATE resources_extended SET 
  name = 'Knox Davidson',
  email = 'knox.davidson@company.com'
WHERE emp_id = 'EMP6014';

UPDATE resources_extended SET 
  name = 'Quinn Shields',
  email = 'quinn.shields@company.com'
WHERE emp_id = 'EMP6015';