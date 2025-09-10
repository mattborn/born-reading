#!/usr/bin/env node

const fs = require('fs')
const ghost = (text) => console.log(`\x1b[2m${text}\x1b[0m`)

const books = fs
  .readFileSync('books.csv', 'utf-8')
  .split('\n')
  .slice(1)
  .filter((l) => l.trim())
  .map((l) => {
    const [title, read, chapters] = l.split(',')
    return {
      title,
      read: +read,
      chapters: +chapters,
      remaining: +chapters - +read,
    }
  })

const egermeier = books.find((b) => b.title.includes('Egermeier'))
const queue = [
  ...books
    .filter((b) => b.read > 0 && b.read < b.chapters)
    .sort((a, b) => a.remaining - b.remaining),
  ...books
    .filter((b) => b.read === 0)
    .sort((a, b) => a.title.localeCompare(b.title)),
].filter((b) => !b.title.includes('Egermeier'))

const booksPerDay = +process.argv[2] || 1
let [currentMonth, egRemaining, queueIndex, monthlyFinished] = [
  -1,
  egermeier.remaining,
  booksPerDay,
  [],
]
let activeBooks = queue.slice(0, booksPerDay).map((b) => ({ ...b }))

for (let day = 0; day < egermeier.remaining; day++) {
  const date = new Date(Date.now() + day * 864e5)
  const month = date.getMonth()

  if (month !== currentMonth) {
    monthlyFinished.length &&
      ghost(`Finished: ${monthlyFinished.join(', ')}`) +
        ghost(`Egermeier: ${egRemaining} chapters remaining`)
    day && ghost('')
    ghost(date.toLocaleDateString('en-US', { month: 'long' }))
    ;(currentMonth = month), (monthlyFinished = [])
  }

  const dailyBooks = ['Egermeier’s Bible Story Book']
  egRemaining > 0 && egRemaining--

  activeBooks.forEach((book, i) => {
    if (book.remaining > 0) {
      dailyBooks.push(book.title)
      if (!--book.remaining) {
        monthlyFinished.push(book.title)
        queueIndex < queue.length &&
          (activeBooks[i] = { ...queue[queueIndex++] })
      }
    }
  })

  console.log(
    `${date.toLocaleDateString('en-US', {
      weekday: 'short',
    })} ${date.getDate()}${date.getDate() < 10 ? ' ' : ''} → ${dailyBooks.join(
      ', ',
    )}`,
  )
}

monthlyFinished.length &&
  ghost(`Finished: ${monthlyFinished.join(', ')}`) +
    ghost(`Egermeier: ${egRemaining} chapters remaining`)
