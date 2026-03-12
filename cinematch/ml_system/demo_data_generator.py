#!/usr/bin/env python3
"""
CineMatch Demo Data Generator
Generates realistic movie data for the recommendation system.
Users will provide their own TMDB API key in the frontend.
"""

import json
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any
import numpy as np

# Sample movie data for demo purposes
SAMPLE_MOVIES = [
    {
        "id": 1,
        "title": "Inception",
        "overview": "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
        "genres": ["Action", "Sci-Fi", "Thriller"],
        "keywords": ["dream", "subconscious", "heist", "mind", "reality", "thief", "corporate espionage"],
        "vote_average": 8.4,
        "vote_count": 32000,
        "popularity": 85.5,
        "release_date": "2010-07-16",
        "runtime": 148,
        "cast": [
            {"id": 1, "name": "Leonardo DiCaprio", "character": "Cobb"},
            {"id": 2, "name": "Joseph Gordon-Levitt", "character": "Arthur"},
            {"id": 3, "name": "Elliot Page", "character": "Ariadne"}
        ],
        "directors": ["Christopher Nolan"],
        "trailer_key": "YoHD9XEInc0"
    },
    {
        "id": 2,
        "title": "The Dark Knight",
        "overview": "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests.",
        "genres": ["Action", "Crime", "Drama"],
        "keywords": ["batman", "joker", "gotham", "superhero", "chaos", "anarchy", "vigilante"],
        "vote_average": 9.0,
        "vote_count": 28000,
        "popularity": 92.3,
        "release_date": "2008-07-18",
        "runtime": 152,
        "cast": [
            {"id": 1, "name": "Christian Bale", "character": "Bruce Wayne"},
            {"id": 4, "name": "Heath Ledger", "character": "Joker"},
            {"id": 5, "name": "Aaron Eckhart", "character": "Harvey Dent"}
        ],
        "directors": ["Christopher Nolan"],
        "trailer_key": "EXeTwQWrcwY"
    },
    {
        "id": 3,
        "title": "Interstellar",
        "overview": "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        "genres": ["Adventure", "Drama", "Sci-Fi"],
        "keywords": ["space", "wormhole", "time", "black hole", "survival", "future", "exploration"],
        "vote_average": 8.7,
        "vote_count": 31000,
        "popularity": 88.9,
        "release_date": "2014-11-07",
        "runtime": 169,
        "cast": [
            {"id": 6, "name": "Matthew McConaughey", "character": "Cooper"},
            {"id": 7, "name": "Anne Hathaway", "character": "Brand"},
            {"id": 8, "name": "Jessica Chastain", "character": "Murph"}
        ],
        "directors": ["Christopher Nolan"],
        "trailer_key": "zSWdZVtXT7E"
    },
    {
        "id": 4,
        "title": "Parasite",
        "overview": "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
        "genres": ["Comedy", "Drama", "Thriller"],
        "keywords": ["class", "family", "deception", "social commentary", "wealth", "poverty", "korea"],
        "vote_average": 8.5,
        "vote_count": 22000,
        "popularity": 78.4,
        "release_date": "2019-11-01",
        "runtime": 132,
        "cast": [
            {"id": 9, "name": "Song Kang-ho", "character": "Kim Ki-taek"},
            {"id": 10, "name": "Lee Sun-kyun", "character": "Park Dong-ik"},
            {"id": 11, "name": "Cho Yeo-jeong", "character": "Choi Yeon-gyo"}
        ],
        "directors": ["Bong Joon-ho"],
        "trailer_key": "5xH0HfJHsaY"
    },
    {
        "id": 5,
        "title": "The Matrix",
        "overview": "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.",
        "genres": ["Action", "Sci-Fi"],
        "keywords": ["virtual reality", "hacker", "ai", "simulation", "dystopia", "chosen one", "kung fu"],
        "vote_average": 8.7,
        "vote_count": 17000,
        "popularity": 82.1,
        "release_date": "1999-03-31",
        "runtime": 136,
        "cast": [
            {"id": 12, "name": "Keanu Reeves", "character": "Neo"},
            {"id": 13, "name": "Laurence Fishburne", "character": "Morpheus"},
            {"id": 14, "name": "Carrie-Anne Moss", "character": "Trinity"}
        ],
        "directors": ["Lana Wachowski", "Lilly Wachowski"],
        "trailer_key": "vKQi3bBA1y8"
    },
    {
        "id": 6,
        "title": "Pulp Fiction",
        "overview": "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
        "genres": ["Crime", "Drama"],
        "keywords": ["nonlinear", "hitmen", "boxer", "gangster", "diner", "violence", "redemption"],
        "vote_average": 8.9,
        "vote_count": 19000,
        "popularity": 79.8,
        "release_date": "1994-10-14",
        "runtime": 154,
        "cast": [
            {"id": 15, "name": "John Travolta", "character": "Vincent Vega"},
            {"id": 16, "name": "Uma Thurman", "character": "Mia Wallace"},
            {"id": 17, "name": "Samuel L. Jackson", "character": "Jules Winnfield"}
        ],
        "directors": ["Quentin Tarantino"],
        "trailer_key": "s7EdQ4FqbhY"
    },
    {
        "id": 7,
        "title": "The Shawshank Redemption",
        "overview": "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
        "genres": ["Drama"],
        "keywords": ["prison", "friendship", "hope", "redemption", "injustice", "escape", "corruption"],
        "vote_average": 9.3,
        "vote_count": 25000,
        "popularity": 91.2,
        "release_date": "1994-09-23",
        "runtime": 142,
        "cast": [
            {"id": 18, "name": "Tim Robbins", "character": "Andy Dufresne"},
            {"id": 19, "name": "Morgan Freeman", "character": "Ellis Boyd 'Red' Redding"},
            {"id": 20, "name": "Bob Gunton", "character": "Warden Norton"}
        ],
        "directors": ["Frank Darabont"],
        "trailer_key": "NmzuHjWmXOc"
    },
    {
        "id": 8,
        "title": "Fight Club",
        "overview": "An insomniac office worker and a devil-may-care soapmaker form an underground fight club that evolves into much more.",
        "genres": ["Drama"],
        "keywords": ["underground", "identity", "consumerism", "masculinity", "anarchy", "dual personality"],
        "vote_average": 8.8,
        "vote_count": 27000,
        "popularity": 84.7,
        "release_date": "1999-10-15",
        "runtime": 139,
        "cast": [
            {"id": 21, "name": "Brad Pitt", "character": "Tyler Durden"},
            {"id": 22, "name": "Edward Norton", "character": "The Narrator"},
            {"id": 23, "name": "Meat Loaf", "character": "Robert Paulson"}
        ],
        "directors": ["David Fincher"],
        "trailer_key": "qtRKdVHc-cE"
    },
    {
        "id": 9,
        "title": "Forrest Gump",
        "overview": "The presidencies of Kennedy and Johnson, the Vietnam War, and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
        "genres": ["Drama", "Romance"],
        "keywords": ["history", "vietnam war", "love", "running", "friendship", "americana", "inspiration"],
        "vote_average": 8.8,
        "vote_count": 21000,
        "popularity": 80.3,
        "release_date": "1994-07-06",
        "runtime": 142,
        "cast": [
            {"id": 24, "name": "Tom Hanks", "character": "Forrest Gump"},
            {"id": 25, "name": "Robin Wright", "character": "Jenny Curran"},
            {"id": 26, "name": "Gary Sinise", "character": "Lieutenant Dan Taylor"}
        ],
        "directors": ["Robert Zemeckis"],
        "trailer_key": "bLvqoHBptjg"
    },
    {
        "id": 10,
        "title": "The Godfather",
        "overview": "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
        "genres": ["Crime", "Drama"],
        "keywords": ["mafia", "family", "power", "betrayal", "organized crime", "legacy", "italian"],
        "vote_average": 9.2,
        "vote_count": 18000,
        "popularity": 87.6,
        "release_date": "1972-03-24",
        "runtime": 175,
        "cast": [
            {"id": 27, "name": "Marlon Brando", "character": "Don Vito Corleone"},
            {"id": 28, "name": "Al Pacino", "character": "Michael Corleone"},
            {"id": 29, "name": "James Caan", "character": "Sonny Corleone"}
        ],
        "directors": ["Francis Ford Coppola"],
        "trailer_key": "sY1S34973zA"
    },
    {
        "id": 11,
        "title": "Blade Runner 2049",
        "overview": "Young Blade Runner K's discovery of a long-buried secret leads him to track down former Blade Runner Rick Deckard.",
        "genres": ["Action", "Drama", "Sci-Fi"],
        "keywords": ["cyberpunk", "replicant", "future", "dystopia", "identity", "memory", "neon"],
        "vote_average": 8.0,
        "vote_count": 14000,
        "popularity": 76.5,
        "release_date": "2017-10-06",
        "runtime": 164,
        "cast": [
            {"id": 30, "name": "Ryan Gosling", "character": "K"},
            {"id": 31, "name": "Harrison Ford", "character": "Rick Deckard"},
            {"id": 32, "name": "Ana de Armas", "character": "Joi"}
        ],
        "directors": ["Denis Villeneuve"],
        "trailer_key": "gCcx85zbxz4"
    },
    {
        "id": 12,
        "title": "Dune: Part One",
        "overview": "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset while its heir becomes troubled by visions of a dark future.",
        "genres": ["Action", "Adventure", "Sci-Fi"],
        "keywords": ["desert", "spice", "prophecy", "politics", "epic", "space", "destiny"],
        "vote_average": 8.0,
        "vote_count": 16000,
        "popularity": 89.4,
        "release_date": "2021-10-22",
        "runtime": 155,
        "cast": [
            {"id": 33, "name": "Timothée Chalamet", "character": "Paul Atreides"},
            {"id": 34, "name": "Rebecca Ferguson", "character": "Lady Jessica"},
            {"id": 35, "name": "Oscar Isaac", "character": "Duke Leto Atreides"}
        ],
        "directors": ["Denis Villeneuve"],
        "trailer_key": "n9xhJrPXop4"
    },
    {
        "id": 13,
        "title": "Spider-Man: Into the Spider-Verse",
        "overview": "Teen Miles Morales becomes the Spider-Man of his universe, and must join with five spider-powered individuals from other dimensions to stop a threat.",
        "genres": ["Animation", "Action", "Adventure"],
        "keywords": ["superhero", "multiverse", "animation", "coming of age", "spider", "comic book"],
        "vote_average": 8.4,
        "vote_count": 15000,
        "popularity": 83.2,
        "release_date": "2018-12-14",
        "runtime": 117,
        "cast": [
            {"id": 36, "name": "Shameik Moore", "character": "Miles Morales"},
            {"id": 37, "name": "Jake Johnson", "character": "Peter B. Parker"},
            {"id": 38, "name": "Hailee Steinfeld", "character": "Gwen Stacy"}
        ],
        "directors": ["Bob Persichetti", "Peter Ramsey", "Rodney Rothman"],
        "trailer_key": "tg52up16eq0"
    },
    {
        "id": 14,
        "title": "Get Out",
        "overview": "A young African-American visits his white girlfriend's parents for the weekend, where his simmering uneasiness about their reception of him eventually reaches a boiling point.",
        "genres": ["Horror", "Mystery", "Thriller"],
        "keywords": ["racism", "horror", "social commentary", "suspense", "psychological", "cult"],
        "vote_average": 7.7,
        "vote_count": 12000,
        "popularity": 71.8,
        "release_date": "2017-02-24",
        "runtime": 104,
        "cast": [
            {"id": 39, "name": "Daniel Kaluuya", "character": "Chris Washington"},
            {"id": 40, "name": "Allison Williams", "character": "Rose Armitage"},
            {"id": 41, "name": "Bradley Whitford", "character": "Dean Armitage"}
        ],
        "directors": ["Jordan Peele"],
        "trailer_key": "DzfpyUB60YY"
    },
    {
        "id": 15,
        "title": "Mad Max: Fury Road",
        "overview": "In a post-apocalyptic wasteland, a woman rebels against a tyrannical ruler in search for her homeland with the aid of a group of female prisoners.",
        "genres": ["Action", "Adventure", "Sci-Fi"],
        "keywords": ["post-apocalyptic", "wasteland", "cars", "chase", "feminism", "survival", "action"],
        "vote_average": 8.1,
        "vote_count": 16000,
        "popularity": 81.5,
        "release_date": "2015-05-15",
        "runtime": 120,
        "cast": [
            {"id": 42, "name": "Tom Hardy", "character": "Max Rockatansky"},
            {"id": 43, "name": "Charlize Theron", "character": "Imperator Furiosa"},
            {"id": 44, "name": "Nicholas Hoult", "character": "Nux"}
        ],
        "directors": ["George Miller"],
        "trailer_key": "hEJnMQG9ev8"
    },
    {
        "id": 16,
        "title": "La La Land",
        "overview": "While navigating their careers in Los Angeles, a pianist and an actress fall in love while attempting to reconcile their aspirations.",
        "genres": ["Comedy", "Drama", "Music"],
        "keywords": ["musical", "romance", "dreams", "jazz", "los angeles", "love", "ambition"],
        "vote_average": 8.0,
        "vote_count": 14000,
        "popularity": 77.3,
        "release_date": "2016-12-25",
        "runtime": 128,
        "cast": [
            {"id": 45, "name": "Ryan Gosling", "character": "Sebastian"},
            {"id": 46, "name": "Emma Stone", "character": "Mia"},
            {"id": 47, "name": "Rosemarie DeWitt", "character": "Laura"}
        ],
        "directors": ["Damien Chazelle"],
        "trailer_key": "0pdqf4P9MB8"
    },
    {
        "id": 17,
        "title": "The Social Network",
        "overview": "As Harvard student Mark Zuckerberg creates the social networking site that would become known as Facebook, he is sued by the twins who claimed he stole their idea.",
        "genres": ["Biography", "Drama"],
        "keywords": ["facebook", "technology", "startup", "betrayal", "genius", "lawsuit", "college"],
        "vote_average": 7.8,
        "vote_count": 13000,
        "popularity": 73.9,
        "release_date": "2010-10-01",
        "runtime": 120,
        "cast": [
            {"id": 48, "name": "Jesse Eisenberg", "character": "Mark Zuckerberg"},
            {"id": 49, "name": "Andrew Garfield", "character": "Eduardo Saverin"},
            {"id": 50, "name": "Justin Timberlake", "character": "Sean Parker"}
        ],
        "directors": ["David Fincher"],
        "trailer_key": "lB95KLmpLR4"
    },
    {
        "id": 18,
        "title": "Whiplash",
        "overview": "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing.",
        "genres": ["Drama", "Music"],
        "keywords": ["jazz", "drums", "music school", "perfectionism", "abuse", "ambition", "mentor"],
        "vote_average": 8.5,
        "vote_count": 11000,
        "popularity": 75.2,
        "release_date": "2014-10-10",
        "runtime": 106,
        "cast": [
            {"id": 51, "name": "Miles Teller", "character": "Andrew Neiman"},
            {"id": 52, "name": "J.K. Simmons", "character": "Terence Fletcher"},
            {"id": 53, "name": "Melissa Benoist", "character": "Nicole"}
        ],
        "directors": ["Damien Chazelle"],
        "trailer_key": "7d_jQycdQGo"
    },
    {
        "id": 19,
        "title": "Everything Everywhere All at Once",
        "overview": "A middle-aged Chinese immigrant is swept up into an insane adventure in which she alone can save the existence by exploring other universes.",
        "genres": ["Action", "Adventure", "Comedy"],
        "keywords": ["multiverse", "family", "immigrant", "absurdist", "martial arts", "mother daughter"],
        "vote_average": 7.9,
        "vote_count": 9000,
        "popularity": 82.7,
        "release_date": "2022-03-25",
        "runtime": 139,
        "cast": [
            {"id": 54, "name": "Michelle Yeoh", "character": "Evelyn Wang"},
            {"id": 55, "name": "Stephanie Hsu", "character": "Joy Wang"},
            {"id": 56, "name": "Ke Huy Quan", "character": "Waymond Wang"}
        ],
        "directors": ["Daniel Kwan", "Daniel Scheinert"],
        "trailer_key": "wxN1T1uxQ2g"
    },
    {
        "id": 20,
        "title": "Oppenheimer",
        "overview": "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
        "genres": ["Biography", "Drama", "History"],
        "keywords": ["atomic bomb", "physics", "world war ii", "scientist", "politics", "morality", "tragedy"],
        "vote_average": 8.4,
        "vote_count": 11000,
        "popularity": 95.8,
        "release_date": "2023-07-21",
        "runtime": 180,
        "cast": [
            {"id": 57, "name": "Cillian Murphy", "character": "J. Robert Oppenheimer"},
            {"id": 58, "name": "Emily Blunt", "character": "Katherine Oppenheimer"},
            {"id": 59, "name": "Matt Damon", "character": "Leslie Groves"}
        ],
        "directors": ["Christopher Nolan"],
        "trailer_key": "bK6ldnjE3Y0"
    }
]

# Additional movies to expand the dataset
ADDITIONAL_MOVIES = [
    {"id": 21, "title": "The Grand Budapest Hotel", "genres": ["Adventure", "Comedy", "Crime"], "keywords": ["hotel", "concierge", "murder", "comedy", "visual", "wes anderson"], "vote_average": 8.1, "popularity": 72.5, "release_date": "2014-03-28"},
    {"id": 22, "title": "Black Panther", "genres": ["Action", "Adventure", "Sci-Fi"], "keywords": ["superhero", "wakanda", "africa", "marvel", "king", "technology"], "vote_average": 7.3, "popularity": 86.2, "release_date": "2018-02-16"},
    {"id": 23, "title": "Coco", "genres": ["Animation", "Adventure", "Comedy"], "keywords": ["day of the dead", "family", "music", "mexico", "afterlife", "guitar"], "vote_average": 8.4, "popularity": 78.9, "release_date": "2017-11-22"},
    {"id": 24, "title": "Arrival", "genres": ["Drama", "Sci-Fi"], "keywords": ["aliens", "language", "time", "communication", "mother", "science"], "vote_average": 7.9, "popularity": 74.3, "release_date": "2016-11-11"},
    {"id": 25, "title": "Joker", "genres": ["Crime", "Drama", "Thriller"], "keywords": ["villain", "mental illness", "clown", "gotham", "origin story", "society"], "vote_average": 8.4, "popularity": 88.7, "release_date": "2019-10-04"},
    {"id": 26, "title": "Avengers: Endgame", "genres": ["Action", "Adventure", "Drama"], "keywords": ["superhero", "marvel", "time travel", "infinity stones", "team", "epic"], "vote_average": 8.4, "popularity": 94.5, "release_date": "2019-04-26"},
    {"id": 27, "title": "Toy Story", "genres": ["Animation", "Adventure", "Comedy"], "keywords": ["toys", "friendship", "childhood", "pixar", "cowboy", "space ranger"], "vote_average": 8.3, "popularity": 76.8, "release_date": "1995-11-22"},
    {"id": 28, "title": "The Silence of the Lambs", "genres": ["Crime", "Drama", "Thriller"], "keywords": ["serial killer", "fbi", "cannibal", "psychological", "horror", "investigation"], "vote_average": 8.6, "popularity": 70.4, "release_date": "1991-02-14"},
    {"id": 29, "title": "Goodfellas", "genres": ["Biography", "Crime", "Drama"], "keywords": ["mafia", "gangster", "mob", "crime family", "narration", "violence"], "vote_average": 8.7, "popularity": 73.6, "release_date": "1990-09-19"},
    {"id": 30, "title": "The Lion King", "genres": ["Animation", "Adventure", "Drama"], "keywords": ["africa", "lion", "pride", "betrayal", "coming of age", "disney"], "vote_average": 8.5, "popularity": 79.1, "release_date": "1994-06-24"},
    {"id": 31, "title": "Back to the Future", "genres": ["Adventure", "Comedy", "Sci-Fi"], "keywords": ["time travel", "delorean", "1950s", "inventor", "teenager", "parents"], "vote_average": 8.5, "popularity": 77.8, "release_date": "1985-07-03"},
    {"id": 32, "title": "The Departed", "genres": ["Crime", "Drama", "Thriller"], "keywords": ["undercover", "mob", "police", "boston", "betrayal", "identity"], "vote_average": 8.5, "popularity": 75.4, "release_date": "2006-10-06"},
    {"id": 33, "title": "Gladiator", "genres": ["Action", "Adventure", "Drama"], "keywords": ["rome", "revenge", "arena", "emperor", "slavery", "honor"], "vote_average": 8.5, "popularity": 78.3, "release_date": "2000-05-05"},
    {"id": 34, "title": "The Prestige", "genres": ["Drama", "Mystery", "Sci-Fi"], "keywords": ["magicians", "rivalry", "obsession", "twist", "victorian", "science"], "vote_average": 8.5, "popularity": 76.2, "release_date": "2006-10-20"},
    {"id": 35, "title": "Memento", "genres": ["Mystery", "Thriller"], "keywords": ["memory", "amnesia", "revenge", "nonlinear", "tattoo", "investigation"], "vote_average": 8.4, "popularity": 72.8, "release_date": "2000-09-05"},
    {"id": 36, "title": "Alien", "genres": ["Horror", "Sci-Fi"], "keywords": ["space", "alien", "horror", "survival", "crew", "monster"], "vote_average": 8.5, "popularity": 74.1, "release_date": "1979-05-25"},
    {"id": 37, "title": "Apocalypse Now", "genres": ["Drama", "Mystery", "War"], "keywords": ["vietnam war", "madness", "river", "colonel", "horror", "darkness"], "vote_average": 8.5, "popularity": 69.7, "release_date": "1979-08-15"},
    {"id": 38, "title": "American History X", "genres": ["Crime", "Drama"], "keywords": ["racism", "neo-nazi", "prison", "redemption", "brothers", "venice beach"], "vote_average": 8.5, "popularity": 68.9, "release_date": "1998-10-30"},
    {"id": 39, "title": "Raiders of the Lost Ark", "genres": ["Action", "Adventure"], "keywords": ["archaeologist", "nazis", "ark", "adventure", "treasure", "whip"], "vote_average": 8.4, "popularity": 75.6, "release_date": "1981-06-12"},
    {"id": 40, "title": "Casablanca", "genres": ["Drama", "Romance", "War"], "keywords": ["morocco", "wwii", "love", "sacrifice", "piano", "resistance"], "vote_average": 8.5, "popularity": 66.3, "release_date": "1942-11-26"},
    {"id": 41, "title": "The Shining", "genres": ["Drama", "Horror"], "keywords": ["hotel", "isolation", "madness", "winter", "psychic", "kubrick"], "vote_average": 8.4, "popularity": 73.5, "release_date": "1980-05-23"},
    {"id": 42, "title": "Psycho", "genres": ["Horror", "Mystery", "Thriller"], "keywords": ["motel", "shower", "mother", "split personality", "hitchcock", "killer"], "vote_average": 8.5, "popularity": 67.8, "release_date": "1960-09-08"},
    {"id": 43, "title": "The Green Mile", "genres": ["Crime", "Drama", "Fantasy"], "keywords": ["prison", "death row", "miracle", "healing", "compassion", "supernatural"], "vote_average": 8.6, "popularity": 74.2, "release_date": "1999-12-10"},
    {"id": 44, "title": "Saving Private Ryan", "genres": ["Drama", "War"], "keywords": ["wwii", "normandy", "rescue", "soldiers", "brothers", "sacrifice"], "vote_average": 8.6, "popularity": 79.4, "release_date": "1998-07-24"},
    {"id": 45, "title": "Terminator 2: Judgment Day", "genres": ["Action", "Sci-Fi"], "keywords": ["robot", "future", "cyborg", "protector", "liquid metal", "apocalypse"], "vote_average": 8.6, "popularity": 76.5, "release_date": "1991-07-03"},
    {"id": 46, "title": "Se7en", "genres": ["Crime", "Drama", "Mystery"], "keywords": ["serial killer", "seven sins", "detective", "rain", "dark", "ending"], "vote_average": 8.6, "popularity": 78.9, "release_date": "1995-09-22"},
    {"id": 47, "title": "The Intouchables", "genres": ["Biography", "Comedy", "Drama"], "keywords": ["friendship", "disability", "caregiver", "paris", "inspiration", "unlikely"], "vote_average": 8.5, "popularity": 71.2, "release_date": "2011-11-02"},
    {"id": 48, "title": "Spirited Away", "genres": ["Animation", "Adventure", "Family"], "keywords": ["spirits", "bathhouse", "witch", "japan", "fantasy", "ghibli"], "vote_average": 8.6, "popularity": 75.8, "release_date": "2001-07-20"},
    {"id": 49, "title": "The Pianist", "genres": ["Biography", "Drama", "Music"], "keywords": ["wwii", "holocaust", "piano", "survival", "warsaw", "jewish"], "vote_average": 8.5, "popularity": 70.6, "release_date": "2002-09-25"},
    {"id": 50, "title": "Leon: The Professional", "genres": ["Action", "Crime", "Drama"], "keywords": ["hitman", "girl", "revenge", "new york", "training", "corrupt"], "vote_average": 8.5, "popularity": 74.7, "release_date": "1994-11-18"},
]

def generate_full_movie_data():
    """Generate complete movie dataset with all fields"""
    movies = []
    
    # Start with detailed movies
    for movie in SAMPLE_MOVIES:
        movies.append(enrich_movie_data(movie))
    
    # Add additional movies with generated details
    for movie in ADDITIONAL_MOVIES:
        detailed_movie = {
            **movie,
            "overview": f"An acclaimed film in the {', '.join(movie['genres'])} genre.",
            "vote_count": random.randint(5000, 25000),
            "runtime": random.randint(90, 180),
            "cast": generate_random_cast(),
            "directors": [random.choice(["Christopher Nolan", "Steven Spielberg", "Martin Scorsese", "Quentin Tarantino", "David Fincher"])],
            "trailer_key": None
        }
        movies.append(enrich_movie_data(detailed_movie))
    
    return movies

def enrich_movie_data(movie: Dict) -> Dict:
    """Add image URLs and other derived fields to movie"""
    base_url = "https://image.tmdb.org/t/p"
    
    # Generate poster paths (in real app, these come from TMDB)
    movie_id = movie['id']
    movie['poster_path'] = f"/poster_{movie_id}.jpg"
    movie['poster_url'] = f"{base_url}/w500{movie['poster_path']}"
    movie['backdrop_path'] = f"/backdrop_{movie_id}.jpg"
    movie['backdrop_url'] = f"{base_url}/original{movie['backdrop_path']}"
    
    # Ensure all fields exist
    movie.setdefault('vote_count', random.randint(5000, 30000))
    movie.setdefault('runtime', random.randint(90, 180))
    movie.setdefault('tagline', '')
    movie.setdefault('status', 'Released')
    
    return movie

def generate_random_cast() -> List[Dict]:
    """Generate random cast members"""
    actors = [
        "Tom Hanks", "Meryl Streep", "Denzel Washington", "Cate Blanchett",
        "Leonardo DiCaprio", "Scarlett Johansson", "Robert Downey Jr.", "Jennifer Lawrence",
        "Brad Pitt", "Natalie Portman", "Johnny Depp", "Emma Stone"
    ]
    return [
        {"id": i, "name": random.choice(actors), "character": f"Character {i}"}
        for i in range(1, 4)
    ]

def generate_genres() -> List[Dict]:
    """Generate genre list"""
    return [
        {"id": 28, "name": "Action"},
        {"id": 12, "name": "Adventure"},
        {"id": 16, "name": "Animation"},
        {"id": 35, "name": "Comedy"},
        {"id": 80, "name": "Crime"},
        {"id": 99, "name": "Documentary"},
        {"id": 18, "name": "Drama"},
        {"id": 10751, "name": "Family"},
        {"id": 14, "name": "Fantasy"},
        {"id": 36, "name": "History"},
        {"id": 27, "name": "Horror"},
        {"id": 10402, "name": "Music"},
        {"id": 9648, "name": "Mystery"},
        {"id": 10749, "name": "Romance"},
        {"id": 878, "name": "Sci-Fi"},
        {"id": 10770, "name": "TV Movie"},
        {"id": 53, "name": "Thriller"},
        {"id": 10752, "name": "War"},
        {"id": 37, "name": "Western"}
    ]

if __name__ == "__main__":
    movies = generate_full_movie_data()
    print(f"Generated {len(movies)} movies")
    print(f"Sample: {movies[0]['title']} - {movies[0]['genres']}")
