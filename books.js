#!/usr/bin/env node

const fs = require('fs')

const ghost = (text) => console.log(`\x1b[2m${text}\x1b[0m`)

const books = fs
  .readFileSync('books.csv', 'utf-8')
  .split('\n')
  .slice(1)
  .filter((line) => line.trim())
  .map((line) => {
    const [title, read, chapters] = line.split(',')
    return { title, read: +read, chapters: +chapters }
  })

const reading = books
  .filter((b) => b.read > 0 && b.read < b.chapters)
  .sort((a, b) => a.chapters - a.read - (b.chapters - b.read))
const notStarted = books
  .filter((b) => b.read === 0)
  .sort((a, b) => a.title.localeCompare(b.title))
const finished = books
  .filter((b) => b.read === b.chapters)
  .sort((a, b) => a.title.localeCompare(b.title))

ghost(`We're reading these ${reading.length} books:`)
reading.forEach((b, i) =>
  console.log(`${i + 1}. ${b.title} - ${b.read}/${b.chapters} chapters`),
)

ghost(`\nThese ${notStarted.length} books are up next:`)
notStarted.forEach((b, i) => console.log(`${i + 1}. ${b.title}`))

ghost(`\nWe finished these ${finished.length} books:`)
finished.forEach((b, i) => ghost(`${i + 1}. ${b.title}`))
