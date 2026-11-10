// questions.js - backup questions
// These are used when the Open Trivia API is not available (no internet, API busy, etc.)
// Each question has: question text, 4 options, and 'correct' = index (0-3) of the right option

// Backup questions 
const quizData = {
    general: [
        {
            question: "What is the capital of France?",
            options: ["London", "Berlin", "Paris", "Madrid"],
            correct: 2
        },
        {
            question: "Which planet is known as the Red Planet?",
            options: ["Venus", "Mars", "Jupiter", "Saturn"],
            correct: 1
        },
        {
            question: "Who painted the Mona Lisa?",
            options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
            correct: 2
        },
        {
            question: "What is the largest ocean on Earth?",
            options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
            correct: 3
        },
        {
            question: "In which year did World War II end?",
            options: ["1943", "1944", "1945", "1946"],
            correct: 2
        },
        {
            question: "What is the smallest country in the world?",
            options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
            correct: 1
        },
        {
            question: "Who wrote 'Romeo and Juliet'?",
            options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
            correct: 1
        },
        {
            question: "What is the tallest mountain in the world?",
            options: ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"],
            correct: 2
        },
        {
            question: "Which country is famous for the Taj Mahal?",
            options: ["Pakistan", "India", "Bangladesh", "Nepal"],
            correct: 1
        },
        {
            question: "What is the chemical symbol for gold?",
            options: ["Go", "Gd", "Au", "Ag"],
            correct: 2
        }
    ],
    science: [
        {
            question: "What is the speed of light in vacuum?",
            options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "600,000 km/s"],
            correct: 0
        },
        {
            question: "What is the powerhouse of the cell?",
            options: ["Nucleus", "Ribosome", "Mitochondria", "Chloroplast"],
            correct: 2
        },
        {
            question: "What is the chemical formula for water?",
            options: ["H2O", "CO2", "O2", "H2O2"],
            correct: 0
        },
        {
            question: "What is the atomic number of carbon?",
            options: ["4", "6", "8", "12"],
            correct: 1
        },
        {
            question: "What is the study of living organisms called?",
            options: ["Geology", "Biology", "Astronomy", "Chemistry"],
            correct: 1
        },
        {
            question: "What is the smallest unit of life?",
            options: ["Atom", "Molecule", "Cell", "Tissue"],
            correct: 2
        },
        {
            question: "What gas do plants absorb from the atmosphere?",
            options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
            correct: 2
        },
        {
            question: "What is the boiling point of water at sea level?",
            options: ["90°C", "100°C", "110°C", "120°C"],
            correct: 1
        },
        {
            question: "What is DNA short for?",
            options: ["Deoxyribonucleic Acid", "Dinitrogen Acid", "Dioxin Acid", "Denatured Acid"],
            correct: 0
        },
        {
            question: "What force keeps planets in orbit around the sun?",
            options: ["Magnetism", "Friction", "Gravity", "Inertia"],
            correct: 2
        }
    ],
    technology: [
        {
            question: "Who is known as the father of computers?",
            options: ["Steve Jobs", "Bill Gates", "Charles Babbage", "Alan Turing"],
            correct: 2
        },
        {
            question: "What does HTML stand for?",
            options: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"],
            correct: 0
        },
        {
            question: "What does CPU stand for?",
            options: ["Central Processing Unit", "Computer Personal Unit", "Central Processor Utility", "Computer Processing Unit"],
            correct: 0
        },
        {
            question: "What year was the first iPhone released?",
            options: ["2005", "2006", "2007", "2008"],
            correct: 2
        },
        {
            question: "What does AI stand for?",
            options: ["Automated Intelligence", "Artificial Intelligence", "Advanced Interface", "Automated Interface"],
            correct: 1
        },
        {
            question: "What programming language is known as the 'language of the web'?",
            options: ["Python", "Java", "JavaScript", "C++"],
            correct: 2
        },
        {
            question: "What does USB stand for?",
            options: ["Universal Serial Bus", "United System Bus", "Universal System Browser", "United Serial Browser"],
            correct: 0
        },
        {
            question: "Who founded Microsoft?",
            options: ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Elon Musk"],
            correct: 1
        },
        {
            question: "What is the most popular programming language in 2023?",
            options: ["Java", "C++", "Python", "Ruby"],
            correct: 2
        },
        {
            question: "What does RAM stand for?",
            options: ["Random Access Memory", "Read Access Memory", "Rapid Access Memory", "Remote Access Memory"],
            correct: 0
        }
    ],
    sports: [
        {
            question: "How many players are on a soccer team on the field?",
            options: ["9", "10", "11", "12"],
            correct: 2
        },
        {
            question: "In which sport would you perform a slam dunk?",
            options: ["Soccer", "Basketball", "Tennis", "Volleyball"],
            correct: 1
        },
        {
            question: "How many Grand Slam tournaments are there in tennis?",
            options: ["3", "4", "5", "6"],
            correct: 1
        },
        {
            question: "What is the national sport of Japan?",
            options: ["Karate", "Judo", "Sumo Wrestling", "Kendo"],
            correct: 2
        },
        {
            question: "How many rings are on the Olympic flag?",
            options: ["4", "5", "6", "7"],
            correct: 1
        },
        {
            question: "In which country were the first modern Olympics held?",
            options: ["Italy", "France", "Greece", "England"],
            correct: 2
        },
        {
            question: "What is the diameter of a basketball hoop in inches?",
            options: ["16", "18", "20", "22"],
            correct: 1
        },
        {
            question: "How many points is a touchdown worth in American football?",
            options: ["5", "6", "7", "8"],
            correct: 1
        },
        {
            question: "What sport is known as 'The Sport of Kings'?",
            options: ["Polo", "Horse Racing", "Cricket", "Golf"],
            correct: 1
        },
        {
            question: "In which sport would you use a shuttlecock?",
            options: ["Tennis", "Squash", "Badminton", "Table Tennis"],
            correct: 2
        }
    ],
    history: [
        {
            question: "Who was the first President of the United States?",
            options: ["Thomas Jefferson", "George Washington", "John Adams", "Benjamin Franklin"],
            correct: 1
        },
        {
            question: "In which year did World War II end?",
            options: ["1943", "1944", "1945", "1946"],
            correct: 2
        },
        {
            question: "Who built the Great Wall of China?",
            options: ["Ming Dynasty", "Qin Dynasty", "Han Dynasty", "Tang Dynasty"],
            correct: 1
        },
        {
            question: "What year did the Titanic sink?",
            options: ["1910", "1911", "1912", "1913"],
            correct: 2
        },
        {
            question: "Who discovered America?",
            options: ["Vasco da Gama", "Christopher Columbus", "Ferdinand Magellan", "Marco Polo"],
            correct: 1
        },
        {
            question: "What ancient wonder was located in Alexandria?",
            options: ["Colossus", "Lighthouse", "Hanging Gardens", "Pyramids"],
            correct: 1
        },
        {
            question: "Who was the first man on the moon?",
            options: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "John Glenn"],
            correct: 1
        },
        {
            question: "When did the Berlin Wall fall?",
            options: ["1987", "1988", "1989", "1990"],
            correct: 2
        },
        {
            question: "Who was the first woman Prime Minister of the UK?",
            options: ["Theresa May", "Margaret Thatcher", "Elizabeth II", "Indira Gandhi"],
            correct: 1
        },
        {
            question: "What empire built Machu Picchu?",
            options: ["Aztec", "Inca", "Maya", "Olmec"],
            correct: 1
        }
    ],
    geography: [
        {
            question: "What is the capital of Australia?",
            options: ["Sydney", "Melbourne", "Canberra", "Brisbane"],
            correct: 2
        },
        {
            question: "Which is the longest river in the world?",
            options: ["Amazon", "Nile", "Yangtze", "Mississippi"],
            correct: 1
        },
        {
            question: "How many continents are there?",
            options: ["5", "6", "7", "8"],
            correct: 2
        },
        {
            question: "What is the smallest country in the world?",
            options: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"],
            correct: 1
        },
        {
            question: "Which desert is the largest in the world?",
            options: ["Sahara", "Arabian", "Gobi", "Antarctic"],
            correct: 0
        },
        {
            question: "What is the tallest mountain in the world?",
            options: ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"],
            correct: 2
        },
        {
            question: "Which ocean is the largest?",
            options: ["Atlantic", "Indian", "Arctic", "Pacific"],
            correct: 3
        },
        {
            question: "What is the capital of Canada?",
            options: ["Toronto", "Vancouver", "Ottawa", "Montreal"],
            correct: 2
        },
        {
            question: "How many countries are in Africa?",
            options: ["48", "52", "54", "58"],
            correct: 2
        },
        {
            question: "Which country has the most islands?",
            options: ["Indonesia", "Philippines", "Sweden", "Norway"],
            correct: 2
        }
    ],
    movies: [
        {
            question: "Who directed 'Inception'?",
            options: ["Steven Spielberg", "Christopher Nolan", "James Cameron", "Martin Scorsese"],
            correct: 1
        },
        {
            question: "Which movie won the Oscar for Best Picture in 1994?",
            options: ["Pulp Fiction", "The Shawshank Redemption", "Forrest Gump", "The Lion King"],
            correct: 2
        },
        {
            question: "Who played Iron Man in the Marvel movies?",
            options: ["Chris Evans", "Chris Hemsworth", "Robert Downey Jr.", "Mark Ruffalo"],
            correct: 2
        },
        {
            question: "What is the highest-grossing film of all time?",
            options: ["Titanic", "Avatar", "Avengers: Endgame", "Star Wars"],
            correct: 1
        },
        {
            question: "Who directed 'The Godfather'?",
            options: ["Martin Scorsese", "Francis Ford Coppola", "Brian De Palma", "Steven Spielberg"],
            correct: 1
        },
        {
            question: "In which year was the first 'Star Wars' movie released?",
            options: ["1975", "1977", "1979", "1981"],
            correct: 1
        },
        {
            question: "Who played Jack in 'Titanic'?",
            options: ["Brad Pitt", "Leonardo DiCaprio", "Tom Cruise", "Johnny Depp"],
            correct: 1
        },
        {
            question: "What is the name of the hobbit played by Elijah Wood?",
            options: ["Samwise", "Frodo", "Merry", "Pippin"],
            correct: 1
        },
        {
            question: "Who directed 'Jurassic Park'?",
            options: ["James Cameron", "Steven Spielberg", "George Lucas", "Ridley Scott"],
            correct: 1
        },
        {
            question: "Which movie features the quote 'Here's looking at you, kid'?",
            options: ["Gone with the Wind", "Casablanca", "The Maltese Falcon", "Citizen Kane"],
            correct: 1
        }
    ],
    music: [
        {
            question: "Who is known as the 'King of Pop'?",
            options: ["Elvis Presley", "Michael Jackson", "Prince", "Madonna"],
            correct: 1
        },
        {
            question: "Which band released the album 'Abbey Road'?",
            options: ["The Rolling Stones", "The Beatles", "Pink Floyd", "Led Zeppelin"],
            correct: 1
        },
        {
            question: "Who sang 'Bohemian Rhapsody'?",
            options: ["Queen", "The Who", "AC/DC", "Aerosmith"],
            correct: 0
        },
        {
            question: "What instrument does a pianist play?",
            options: ["Guitar", "Drums", "Piano", "Violin"],
            correct: 2
        },
        {
            question: "Who is the lead singer of U2?",
            options: ["Mick Jagger", "Bono", "Sting", "Freddie Mercury"],
            correct: 1
        },
        {
            question: "Which artist released the album 'Thriller'?",
            options: ["Prince", "Michael Jackson", "Whitney Houston", "Madonna"],
            correct: 1
        },
        {
            question: "What genre is associated with Bob Marley?",
            options: ["Jazz", "Blues", "Reggae", "Rock"],
            correct: 2
        },
        {
            question: "Who sang 'Like a Rolling Stone'?",
            options: ["Bob Dylan", "Bruce Springsteen", "Neil Young", "Leonard Cohen"],
            correct: 0
        },
        {
            question: "Which classical composer was deaf?",
            options: ["Mozart", "Bach", "Beethoven", "Vivaldi"],
            correct: 2
        },
        {
            question: "Who is the lead vocalist of Coldplay?",
            options: ["Chris Martin", "Thom Yorke", "Brandon Flowers", "Alex Turner"],
            correct: 0
        }
    ],
    books: [
        {
            question: "Who wrote '1984'?",
            options: ["Aldous Huxley", "George Orwell", "Ray Bradbury", "Philip K. Dick"],
            correct: 1
        },
        {
            question: "Who wrote 'Pride and Prejudice'?",
            options: ["Emily Brontë", "Charlotte Brontë", "Jane Austen", "Mary Shelley"],
            correct: 2
        },
        {
            question: "What is the first book in the Harry Potter series?",
            options: ["Chamber of Secrets", "Philosopher's Stone", "Prisoner of Azkaban", "Goblet of Fire"],
            correct: 1
        },
        {
            question: "Who wrote 'The Great Gatsby'?",
            options: ["Ernest Hemingway", "F. Scott Fitzgerald", "John Steinbeck", "William Faulkner"],
            correct: 1
        },
        {
            question: "Who wrote 'To Kill a Mockingbird'?",
            options: ["Harper Lee", "Toni Morrison", "Maya Angelou", "Alice Walker"],
            correct: 0
        },
        {
            question: "What is the name of Sherlock Holmes' assistant?",
            options: ["Watson", "Moriarty", "Lestrade", "Mycroft"],
            correct: 0
        },
        {
            question: "Who wrote 'The Lord of the Rings'?",
            options: ["C.S. Lewis", "J.R.R. Tolkien", "George R.R. Martin", "Terry Pratchett"],
            correct: 1
        },
        {
            question: "In which book would you find the character Atticus Finch?",
            options: ["The Catcher in the Rye", "To Kill a Mockingbird", "Of Mice and Men", "The Grapes of Wrath"],
            correct: 1
        },
        {
            question: "Who wrote 'Moby Dick'?",
            options: ["Mark Twain", "Herman Melville", "Nathaniel Hawthorne", "Edgar Allan Poe"],
            correct: 1
        },
        {
            question: "What is the name of the wizarding school in Harry Potter?",
            options: ["Beauxbatons", "Durmstrang", "Hogwarts", "Ilvermorny"],
            correct: 2
        }
    ],
    animals: [
        {
            question: "What is the largest land animal?",
            options: ["Rhino", "Hippo", "Elephant", "Giraffe"],
            correct: 2
        },
        {
            question: "How many legs does a spider have?",
            options: ["6", "8", "10", "12"],
            correct: 1
        },
        {
            question: "What is the fastest land animal?",
            options: ["Lion", "Cheetah", "Leopard", "Gazelle"],
            correct: 1
        },
        {
            question: "Which animal is known as the 'King of the Jungle'?",
            options: ["Tiger", "Lion", "Gorilla", "Elephant"],
            correct: 1
        },
        {
            question: "What do you call a baby kangaroo?",
            options: ["Cub", "Pup", "Joey", "Kit"],
            correct: 2
        },
        {
            question: "Which bird cannot fly?",
            options: ["Eagle", "Penguin", "Sparrow", "Parrot"],
            correct: 1
        },
        {
            question: "How many hearts does an octopus have?",
            options: ["1", "2", "3", "4"],
            correct: 2
        },
        {
            question: "What is the largest species of shark?",
            options: ["Great White", "Tiger Shark", "Whale Shark", "Bull Shark"],
            correct: 2
        },
        {
            question: "Which animal can change its color?",
            options: ["Frog", "Snake", "Chameleon", "Lizard"],
            correct: 2
        },
        {
            question: "What is a group of lions called?",
            options: ["Pack", "Herd", "Pride", "Flock"],
            correct: 2
        }
    ]
};
