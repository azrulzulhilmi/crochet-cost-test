/*
  App.jsx — Add, Toggle, Delete + localStorage
  
  WHAT IS STATE? (Beginner explanation)
  ─────────────────────────────────────
  "State" is data that your app remembers while it's running.
  
  Think of it like a whiteboard:
    - You write something on it   → the screen updates to show it
    - You erase and rewrite       → the screen updates again
    - You close the browser       → the whiteboard is wiped clean
  
  In React, we use a function called useState() to create state.
  It gives us two things:
    1. The current value (what's on the whiteboard)
    2. A function to update it (the marker to write with)
  
  Example:
    const [name, setName] = useState('')
    - name    → currently an empty string ''
    - setName → call setName('Yarn') to change it to 'Yarn'
    - When you call setName, React re-draws the screen automatically!
*/

import { useState, useEffect } from 'react'

// The key we use to store data in localStorage (like a filename)
const STORAGE_KEY = 'crochet_expenses'

function App() {
  // ── STATE: the list of all expenses ──
  //
  // WHAT IS localStorage? (Beginner explanation)
  // ────────────────────────────────────────────
  // localStorage is a tiny storage box built into your browser.
  // It can save text strings that survive even after you close the tab.
  //
  // Think of it like a sticky note on your fridge:
  //   - You write a note      → it stays there
  //   - You close the fridge  → note is still there tomorrow
  //   - You peel it off       → it's gone
  //
  // BUT there's a catch: localStorage can ONLY save strings (text).
  // Our expenses are a JavaScript array of objects, not a string.
  // So we need two helper functions:
  //
  //   JSON.stringify(array)  → converts [{ name: "Yarn" }] into a text string
  //                            like '[{"name":"Yarn"}]'
  //                            Think: "turn my data INTO a string"
  //
  //   JSON.parse(string)     → converts that text string back into a real array
  //                            Think: "read the string back INTO data"
  //
  // WHEN do we use each?
  //   Saving:  JSON.stringify → write to localStorage
  //   Loading: read from localStorage → JSON.parse
  //

  // ── LOAD saved data when the app opens ──
  // useState can accept a function (called a "lazy initializer").
  // This function runs ONCE — only when the component first appears.
  // It checks localStorage for saved expenses, and if found, loads them.
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY)  // 1. Look for saved data
    if (saved) {
      return JSON.parse(saved)                        // 2. Found! Convert string → array
    }
    return []                                          // 3. Not found → start empty
  })

  // ── SAVE data whenever it changes ──
  //
  // WHAT IS useEffect? (Beginner explanation)
  // ────────────────────────────────────────
  // useEffect is like setting up an automatic rule:
  //   "Every time [expenses] changes, run this code."
  //
  // The [expenses] at the end is called the "dependency array".
  // It tells React: "only run this when expenses changes."
  //
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))  // Save!
  }, [expenses])

  // ── STATE: the three form inputs ──
  // These track what the user is currently typing
  const [name, setName] = useState('')       // item name (e.g. "Milk Cotton Blue")
  const [amount, setAmount] = useState('')   // price (e.g. "12.50") — string so input works nicely
  const [category, setCategory] = useState('') // dropdown choice (e.g. "Yarn")

  // ── HANDLER: what happens when you click "+ Add" or press Enter ──
  function handleAdd(e) {
    // If called from a form submit, prevent the page from reloading
    if (e) e.preventDefault()

    // Guard: don't add if name or amount is empty
    if (!name.trim() || !amount) return

    // Create a new expense object (matching the data shape from the brief)
    const newExpense = {
      id: Date.now(),                       // unique ID using current timestamp
      name: name.trim(),                    // remove extra spaces
      amount: parseFloat(amount),           // convert string "12.50" → number 12.50
      category: category || 'Misc',         // default to Misc if nothing selected
      isSettled: false,                      // new items always start as Pending
    }

    // Add it to the list
    // [...expenses] copies the old array, then newExpense is added at the end
    setExpenses([...expenses, newExpense])

    // Clear the form so the user can type a new item
    setName('')
    setAmount('')
    setCategory('')
  }

  // ── THE MATH: calculate totals using .reduce() ──
  //
  // .reduce() loops through the array and "reduces" it down to a single value.
  // We start with 0, and for each item, we add its amount if it matches.
  //
  const pendingTotal = expenses
    .filter((item) => !item.isSettled)          // only Pending items
    .reduce((sum, item) => sum + item.amount, 0) // add up their amounts

  const settledTotal = expenses
    .filter((item) => item.isSettled)            // only Settled items
    .reduce((sum, item) => sum + item.amount, 0) // add up their amounts

  // ── HANDLER: toggle an item between Pending ↔ Settled ──
  //
  // HOW IT WORKS (step by step):
  //   1. We receive the "id" of the item that was tapped
  //   2. We loop through every item in the array using .map()
  //   3. For each item, we ask: "Is this the one that was tapped?"
  //      - YES → flip its isSettled (true → false, or false → true)
  //      - NO  → leave it unchanged
  //   4. .map() returns a brand-new array with the change applied
  //   5. setExpenses() saves it → React re-draws the screen
  //
  function handleToggle(id) {
    setExpenses(
      expenses.map((item) =>
        item.id === id
          ? { ...item, isSettled: !item.isSettled }  // flip the boolean
          : item                                      // no change
      )
    )
  }

  // ── HANDLER: delete an item ──
  //
  // HOW IT WORKS:
  //   1. We receive the "id" of the item to remove
  //   2. .filter() keeps only items whose id does NOT match
  //   3. The deleted item is simply left out of the new array
  //
  function handleDelete(id) {
    setExpenses(expenses.filter((item) => item.id !== id))
  }

  return (
    // ── Outer wrapper: dark canvas from DESIGN.md ──
    <div className="min-h-screen bg-midnight-base font-body">
      <div className="mx-auto max-w-md min-h-screen flex flex-col bg-storm-gray">

        {/* ═══════════════════════════════════════════════
            ZONE 1 — STICKY HEADER
            App title + subtitle + Pending/Settled cards
        ═══════════════════════════════════════════════ */}
        <header className="sticky top-0 z-10 bg-storm-gray/95 backdrop-blur-sm
                           border-b border-gunmetal px-5 pt-6 pb-4">
          <h1 className="text-2xl font-bold text-canvas-white tracking-tight font-heading">
            🧶 CrochetCost
          </h1>
          <p className="text-sm text-slate-text mt-0.5 tracking-wide">
            Track your material expenses
          </p>

          {/* Summary cards — translucent surfaces per DESIGN.md */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            {/* Pending card */}
            <div className="rounded-[24px] bg-pending-surface border border-pending/15 p-4">
              <p className="text-xs font-medium text-pending uppercase tracking-widest">
                Pending
              </p>
              <p className="text-xl font-bold text-pending mt-1">
                RM {pendingTotal.toFixed(2)}
              </p>
            </div>

            {/* Settled card */}
            <div className="rounded-[24px] bg-settled-surface border border-settled/15 p-4">
              <p className="text-xs font-medium text-settled uppercase tracking-widest">
                Settled
              </p>
              <p className="text-xl font-bold text-settled mt-1">
                RM {settledTotal.toFixed(2)}
              </p>
            </div>
          </div>
        </header>

        {/* ═══════════════════════════════════════════════
            ZONE 2 — SCROLLABLE LIST AREA
            Shows expense items, or empty state if none
        ═══════════════════════════════════════════════ */}
        <main className="flex-1 overflow-y-auto px-5 py-4">

          {expenses.length === 0 ? (
            // ── Empty state ──
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <span className="text-5xl mb-4">🧵</span>
              <p className="text-ash-text font-medium">No expenses yet</p>
              <p className="text-slate-text text-sm mt-1">
                Add your first material cost below
              </p>
            </div>
          ) : (
            // ── Expense list ──
            <ul className="space-y-2">
              {expenses.map((item) => (
                <li
                  key={item.id}
                  className={`flex items-center rounded-[24px] border px-4 py-3.5
                              transition-all duration-200
                              ${
                                item.isSettled
                                  ? 'border-settled/20 bg-settled-surface border-l-4 border-l-settled'
                                  : 'border-gunmetal bg-surface-overlay hover:bg-surface-overlay/80'
                              }`}
                >
                  {/* TOGGLE AREA */}
                  <button
                    type="button"
                    onClick={() => handleToggle(item.id)}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer
                               bg-transparent border-none p-0"
                  >
                    {/* Status indicator */}
                    <span className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-full
                                     border-2 transition-colors duration-200
                                     ${
                                       item.isSettled
                                         ? 'bg-settled border-settled text-midnight-base'
                                         : 'border-slate-text text-transparent'
                                     }`}
                    >
                      {item.isSettled && (
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>

                    {/* Category badge — pill-shaped per DESIGN.md */}
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium
                                     ${
                                       item.isSettled
                                         ? 'bg-settled/15 text-settled'
                                         : 'bg-gunmetal text-ash-text'
                                     }`}
                    >
                      {item.category}
                    </span>

                    {/* Item name */}
                    <span className={`text-sm font-medium truncate transition-colors duration-200
                                     ${
                                       item.isSettled
                                         ? 'text-slate-text line-through'
                                         : 'text-ghost-white'
                                     }`}
                    >
                      {item.name}
                    </span>
                  </button>

                  {/* RIGHT SIDE: amount + delete */}
                  <div className="shrink-0 flex items-center gap-2 ml-3">
                    <span className={`text-sm font-semibold transition-colors duration-200
                                     ${
                                       item.isSettled
                                         ? 'text-settled'
                                         : 'text-canvas-white'
                                     }`}
                    >
                      RM {item.amount.toFixed(2)}
                    </span>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="flex items-center justify-center w-6 h-6 rounded-full
                                 text-slate-text hover:text-red-400 hover:bg-red-400/10
                                 transition-colors duration-150 cursor-pointer
                                 bg-transparent border-none"
                      title="Delete this item"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </main>

        {/* ═══════════════════════════════════════════════
            ZONE 3 — FIXED INPUT BAR
            Dark glass surface with backdrop blur
        ═══════════════════════════════════════════════ */}
        <footer className="sticky bottom-0 z-10 bg-storm-gray/95 backdrop-blur-sm
                           border-t border-gunmetal px-4 py-3">
          <form onSubmit={handleAdd}>
            {/* Row 1: Name + Price */}
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="Item name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 rounded-[10px] border border-gunmetal bg-midnight-base px-3 py-2.5
                           text-sm text-ghost-white placeholder:text-slate-text
                           focus:outline-none focus:ring-2 focus:ring-interactive-glow/30
                           focus:border-interactive-glow transition"
              />
              <input
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-24 rounded-[10px] border border-gunmetal bg-midnight-base px-3 py-2.5
                           text-sm text-ghost-white text-right placeholder:text-slate-text
                           focus:outline-none focus:ring-2 focus:ring-interactive-glow/30
                           focus:border-interactive-glow transition"
              />
            </div>

            {/* Row 2: Category dropdown + Add button */}
            <div className="flex gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="flex-1 rounded-[10px] border border-gunmetal bg-midnight-base px-3 py-2.5
                           text-sm text-ash-text
                           focus:outline-none focus:ring-2 focus:ring-interactive-glow/30
                           focus:border-interactive-glow transition
                           appearance-none cursor-pointer"
              >
                <option value="">Category</option>
                <option value="Yarn">🧶 Yarn</option>
                <option value="Hardware">🔧 Hardware</option>
                <option value="Packaging">📦 Packaging</option>
                <option value="Shipping">🚚 Shipping</option>
                <option value="Misc">📎 Misc</option>
              </select>

              {/* Pill Button — white bg, dark text per DESIGN.md */}
              <button
                type="submit"
                className="rounded-full bg-canvas-white px-5 py-2.5 text-sm font-semibold
                           text-storm-gray hover:bg-ghost-white active:scale-95
                           transition-all duration-150 cursor-pointer"
              >
                + Add
              </button>
            </div>
          </form>
        </footer>

      </div>
    </div>
  )
}

export default App
