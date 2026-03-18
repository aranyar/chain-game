const MAX_VALUE = 100
const REAL_MUL = 10
const MAX_VALUE_REAL = 30 * REAL_MUL
const HIT_COUNT = 3
const ITEMS = 24
const SEGMENT_ANGLE = Math.PI * 2 / ITEMS;

const configs = {
	2: {
		max_value: 20,
		max_mult: [3, 9],
	},
	3: {
		max_value: 99,
		max_mult: [9, 11],
	},
	4: {
		max_value: 99,
		max_mult: [10, 99]
	}
}

let segments = undefined

function fn(num) {
	if (num instanceof Fraction) {
		return num.toFraction()
	}
	if ((num instanceof String || typeof num == "string") && num.indexOf("/") > -1) {
		return num
	}
	return new Number(num).toLocaleString("ru-RU")
}

function numToString(num) {
	if (num instanceof Fraction) {
		return num.toFraction()
	}
	return num.toString()
}

function toMathML(num, sign) {
	if (typeof num == "string" && num.indexOf("/") > -1) {
		num = new Fraction(num)
	}
	if (sign == '-') {
		sign = "&minus;"
	}
	let left = "", right = ""
	if (num instanceof Fraction) {
		if (num.s < 0 && sign) {
			left = "<mo>(</mo><mo>&minus;</mo>"
			right = ")"
		} else if (num.s < 0) {
			left = "<mo>&minus;</mo>"
		}
		if (num.d != 1)
			return `<math display="block">
					<mrow>
					    <mo>${sign}</mo>${left}
						<mfrac>
						  <mn>${num.n}</mn>
						  <mn>${num.d}</mn>
						</mfrac>
						<mo>${right}</mo>
					</mrow>
					</math>`
		else
			num = valueOf(num)
	}
	if (num < 0 && sign) {
		left = "<mo>(</mo><mo>&minus;</mo>"
		right = ")"
		num = -num;
	}
	return `<math display="block">
				<mrow>
				  <mo>${sign}</mo>${left}
				  <mn>${num}</mn>
				  <mo>${right}</mo>
				</mrow>
				</math>`
}

function getRandomInt(min, max) {
	return Math.floor(Math.random() * (max - min + 1)) + min
}

function getRandomFraction() {
    return new Fraction(getRandomInt(1, 7), getRandomInt(1, 10));
}

function getRandomReal() {
    return getRandomInt(1, MAX_VALUE_REAL) / 10
}

function bernoulli(p) {
	return Math.random() < p
}

function randomSign(acc, probDecrease) {
	if (probDecrease === undefined) {
		probDecrease = 0.3 + (acc / MAX_VALUE) * 0.6
	}
	if (probDecrease === 0) {
		return '+'
	}
	if (bernoulli(probDecrease)) {
		const PROB_DIV = 0.65
		return bernoulli(PROB_DIV) ? '/' : '-'
	}
	return bernoulli(0.66) ? '*' : '+'
}

function isInt(x) {
	return Math.abs(x - Math.round(x)) < 1000 * Number.EPSILON
}

function setExpr(acc, sign, b, result) {
	localStorage["sign"] = sign
	localStorage["b"] = numToString(b)
	if (sign == '*')
		sign = (localStorage["level"] <= 4 ? '×' : '·') 
	else if (sign == '/')
		sign = ':'
	right = fn(b)
	// if (b < 0 || (b instanceof Fraction && b.s < 0))
	// 	right = `(${right})`
	localStorage["sign"] = sign
	localStorage["exprRight"] = `${right}`
	localStorage["exprStr"] = `${fn(acc)} ${sign} ${fn(b)} = `
	localStorage["result"] = numToString(result)
}

function genRealExpr(acc) {
	let signs = Array.from('*+/')
	let sel = signs.map(() => [])
	for (let [idx, sign] of signs.entries()) {
		for (let i = -MAX_VALUE_REAL; i <= MAX_VALUE_REAL; i++) {
			let b = i / REAL_MUL
			let result = eval(`${acc} ${sign} ${b}`)
			let intResult = result * REAL_MUL
			if (!isInt(acc) && !isInt(b) && sign != '+' && sign != '-') {
				continue;
			}
			if ((b == 0 || b == 1) && sign != '+' && sign != '-') {
				continue;
			}
			if (isInt(intResult) && Math.abs(intResult) <= MAX_VALUE_REAL) {
				sel[idx].push([b, Math.round(intResult) / REAL_MUL])
			}
		}
	}
	while (true) {
		let signIdx = getRandomInt(0, 3)
		if (signIdx == 3) {
			signIdx = 1;
		}
		let sign = signs[signIdx]
		if (sel[signIdx].length == 0) {
			continue
		}
		let [b, result] = sel[signIdx][getRandomInt(0, sel[signIdx].length - 1)]
		if (Math.abs(b) == 1 && (sign == '*' || sign == '/')) {
			if (localStorage["lastStupid"] < 6) {
				continue
			}
			localStorage["lastStupid"] = 0
		} else {
			localStorage["lastStupid"]++
		}
		if (sign == '+' && b < 0) {
			sign = '-'
			b *= -1
		}
		setExpr(acc, sign, b, result)
		break;
	}
}

function genFractionExpr(acc) {
	let signs = Array.from('*+/')

	let sel = signs.map(() => [])
	let accFraction = new Fraction(acc)
	let MAX_N = 8
	let MAX_D = 9
	for (let [idx, sign] of signs.entries()) {
		for (let n = -MAX_N; n <= MAX_N; n++) {
			for (let d = 1; d <= MAX_D; d++) {
				let f = new Fraction(n, d)
				let result = undefined;
				if (sign == "*") {
					result = accFraction.mul(f)
				} else if (sign == "+") {
					result = accFraction.add(f)
				} else if (sign == "/") {
					if (n == 0)
						continue
					result = accFraction.div(f)
				}
				if (-8 <= result.n && result.n <= 8 && -20 <= result.d && result.d <= 20) {
					sel[idx].push([f, result])
				}
			}
		}
	}

	while (true) {
		let signIdx = getRandomInt(0, 3)
		if (signIdx == 3) {
			signIdx = 1;
		}
		let sign = signs[signIdx]
		if (sel[signIdx].length == 0) {
			continue
		}
		let [b, result] = sel[signIdx][getRandomInt(0, sel[signIdx].length - 1)]
		// if (Math.abs(b) == 1 && (sign == '*' || sign == '/')) {
		// 	if (localStorage["lastStupid"] < 6) {
		// 		continue
		// 	}
		// 	localStorage["lastStupid"] = 0
		// } else {
		// 	localStorage["lastStupid"]++
		// }
		if (sign == '+' && b.s < 0) {
			sign = '-'
			b = b.mul(-1)
		}
		setExpr(acc, sign, b, result)
		break;
	}
}

function isValidExpr(acc, b, result, sign, level) {
	let conf = configs[level]
	if (result > conf.max_value) {
		return false
	}
	if (sign == '*') {
		let m1 = Math.min(acc, b)
		let m2 = Math.max(acc, b)
		if (m1 > conf.max_mult[0] || m2 > conf.max_mult[1]) {
			return false
		}
	}
	if (sign == '/') {
		if (b > conf.max_mult[0] || result > conf.max_mult[1]) {
			return false
		}
	}
	return true
}

function genIntExpr(acc) {
	let probDecrease = localStorage.simpleCount >= 2 ? 0 : undefined
	let sign = randomSign(acc, probDecrease)
	for (let i = 0; ; i++) {
		if (i > 100) {
			i = 0;
			// Не получается подобрать выражение с данным знаком. Странно
			sign = randomSign(acc)
		}
		let lowerBound = 0
		if (probDecrease == 0) {
			if (sign == '*')
				lowerBound = 2
			else if (sign == '+')
				lowerBound = 5
		}
		let b = getRandomInt(lowerBound, 9)
		localStorage.sign = sign
		localStorage.b = b
		let result = eval(`${acc} ${sign} ${b}`)
		if (!(result >= 0 && result == Math.floor(result)))
			continue
		if (!isValidExpr(acc, b, result, sign, localStorage.level)) {
			continue;
		}
		if (result == acc || result == 0 || result == 1) {
			if (localStorage.lastStupid < 6) {
				sign = randomSign(acc);
				continue
			}
			localStorage.lastStupid = 0
		} else {
			localStorage.lastStupid++
		}
		if (result <= 10) {
			localStorage.simpleCount++
		} else {
			localStorage.simpleCount = 0
		}
		setExpr(acc, sign, b, result)
		return
	}
}

function getBest() {
	try {
		return JSON.parse(localStorage["bestScore"])[localStorage["level"]] ?? 0
	} catch (e) {
		localStorage["bestScore"] = JSON.stringify({})
		return 0
	}
}

function setBest(score) {
	try {
		bestScore = JSON.parse(localStorage["bestScore"])
		bestScore[localStorage["level"]] = score
		localStorage["bestScore"] = JSON.stringify(bestScore)
	} catch(e) {
		localStorage["bestScore"] = JSON.stringify({})
		return 0
	}
}

function rotateSegments() {
	segments.unshift(segments.pop())
	segments[10].innerHTML = ""
}

function removeBlinking(elem) {
	elem.style["animation-iteration-count"] = "10"
	let listener = (event) => {
		event.target.classList.remove("blinking")
		event.target.removeEventListener("animationiteration", listener)
	}
	elem.addEventListener("animationiteration", listener)
}

function updateExpr() {
	let acc = localStorage["acc"]
	if (localStorage["level"] == "6") {
		genRealExpr(acc)
	} else if (localStorage["level"] == 5) {
		genFractionExpr(acc)
	} else {
		genIntExpr(acc)
	}
	// segments[0].classList.remove("blinking")
	removeBlinking(segments[0])
	segments[0].innerHTML = toMathML(acc, "")
	// segments[0].style.opacity = "1"
	// segments[0].children[0].disabled = true
	// segments[0].children[0].type = "text"
	rotateSegments()
	segments[0].innerHTML = toMathML(localStorage["exprRight"], localStorage["sign"])
	rotateSegments()
	var newInput = document.createElement("input")
	newInput.inputMode = "text"
	segments[0].classList.add("blinking")
	segments[0].appendChild(newInput)
	window.setTimeout(() => { segments[0].children[0].focus(); }, 50)
}

function setResult(res) {
	let elem = document.getElementById("ok")
	if (res == "ok") {
		elem.innerText = "Правильно!"
		elem.className = "correct"
		document.getElementById("hp").className = "correct"
	} else if (res == "fail") {
		elem.innerText = "Неправильно" + (localStorage["failInfo"] ?? "")
		elem.className = "wrong"
		document.getElementById("hp").className = "wrong"
	} else {
		elem.innerText = "Поехали!"
		elem.className = "correct"
		document.getElementById("hp").className = "correct"
	}
}

function priority(sign) {
	switch (sign) {
		case '+':
		case '-':
			return 0;
		case '*':
		case '/':
			return 1;
	}
	return 2;
}

function check() {
	let answer = segments[0].children[0].value
	answer = answer.replace(',', '.').replace(' ', '')
	if (localStorage["level"] == 5) {
		try {
			answer = new Fraction(answer).toFraction()
		} catch {
			segments[0].children[0].value = ""
			return
		}
	} else {
		answer = Number(answer)
		if (Number.isNaN(answer)) {
			segments[0].children[0].value = ""
			return
		}
	}
	let result = localStorage["result"]
	let hitCount = localStorage["hitCount"]
	let score = Number(localStorage["score"])
	if (answer == result) {
		localStorage["checkResult"] = "ok"
		let longExpr = localStorage["longExpr"]
		if (!longExpr)
			longExpr = fn(localStorage["acc"])
		let sign = localStorage["sign"]
		let b = localStorage["b"]
		if (priority(sign) > priority(localStorage["lastSign"])) {
			longExpr = `(${longExpr})`
		}
		longExpr += ` ${sign} ${fn(b)}`
		localStorage["longExpr"] = longExpr
		longExpr += ` = ${fn(answer)}`
		localStorage["displayedLongExpr"] = longExpr
		localStorage["lastSign"] = sign

		localStorage["prevAcc"] = localStorage["acc"]
		localStorage["acc"] = answer
		score++
		localStorage["score"] = score

		if (score > getBest()) {
			setBest(score)
		}
		// document.getElementById("answer").value = ""
		// document.getElementById("expr-next").innerHTML = ""
		let wheel = document.querySelector(".wheel-inner")
		trans = wheel.style.transform
		let angle = 0
		let match = trans.match(/rotateX\((.*)rad\)/)
		if (match) {
			angle = parseFloat(match[1])
		}
		angle += SEGMENT_ANGLE * 2
		wheel.style.transform = `rotateX(${angle}rad)`
		trans = window.getComputedStyle(wheel).transform
		updateExpr()
	} else if (answer != localStorage["lastWrong"]) {
		hitCount--
		localStorage["hitCount"] = hitCount
		localStorage["checkResult"] = "fail"
		localStorage["failInfo"] = ""
		localStorage["lastWrong"] = answer
		if (hitCount == 0) {
			localStorage["score"] = 0
			localStorage["failInfo"] = `, хиты закончились. Очки: ${score}. ${localStorage["exprStr"]} ${result}`
			localStorage["lastWrong"] = null
			resetGame()
		}
	}
	redraw()
}

function setLevel(levelId, levelName) {
	if (window.confirm(`Сменить уровень на ${levelName}? Текущий прогресс будет потерян`)) {
		localStorage["level"] = levelId
		resetGame()
		redraw()
	}
}

function resetWheel() {
	const wheel = document.querySelector(".wheel .wheel-inner")
	const diameter = wheel.clientHeight
	const radius = diameter / 2;
	const height = radius * Math.tan(SEGMENT_ANGLE / 2) * 2
	wheel.style.transform = `rotateX(0rad)`
	segments.forEach((segment, i) => {
		let transform = `rotateX(${ SEGMENT_ANGLE * (i - 1) }rad) translateZ(${ radius }px)`
		segment.style.height = `${height}px`	
		segment.style.transform = transform
		// segment.classList.remove("blinking")
		segment.innerHTML = ""
		segment.addEventListener("keyup", (event) => {
			if (event.key == 'Enter' && segment == segments[0])
				check()
		})
		// segment.children[0].type = "text"
	})
	// segments[0].classList.add("blinking")
	// segments[0].children[0].disabled = false
	// segments[0].children[0].focus()
}

function getRandom(level) {
	switch(level) {
		case "5":
			return getRandomFraction().toFraction()
		case "6":
			return getRandomReal()
		default:
			return getRandomInt(1, 9)
	}
}

function resetGame() {
	resetWheel()
	const wheel = document.querySelector(".wheel .wheel-inner")
	wheel.style.transform = `rotateX(${SEGMENT_ANGLE * 2}rad)`
	localStorage["level"] = localStorage["level"] ?? "3"
	localStorage["prevAcc"] = ""
	localStorage["acc"] = getRandom(localStorage["level"])
	localStorage["longExpr"] = ""
	localStorage["displayedLongExpr"] = ""
	localStorage["lastSign"] = ""
	localStorage["score"] = 0
	localStorage["hitCount"] = HIT_COUNT
	localStorage["lastStupid"] = 0
	localStorage["simpleCount"] = 0
	// segments[0].children[0].value = fn(localStorage["acc"])
	updateExpr()
}

function loadWheel() {
	let values = JSON.parse(localStorage["segments"])
	for (let i = 0; i < segments.length; i++) {
		segments[i].innerHTML = values[i]
	}
}

function saveWheel() {
	localStorage["segments"] = JSON.stringify(segments.map((s) => s.innerHTML))
}

function redraw() {
	saveWheel();
	document.getElementById("hp").innerText = localStorage["hitCount"]
	document.getElementById("hp-max").innerText = HIT_COUNT
	document.getElementById("best-score").innerText = getBest()
	document.getElementById("long-expr").innerText = localStorage["displayedLongExpr"]
	document.getElementById("score").innerText = localStorage["score"]
	// document.getElementById("expr-prev").textContent = localStorage["prevAcc"]
	// document.getElementById("expr-left").textContent = localStorage["acc"]
	// document.getElementById("expr-right").textContent = localStorage["exprRight"]
	setResult(localStorage["checkResult"])
	segments[0].innerHTML = `<input type="text" inputmode="text" pattern="-?[0-9]+([.,][0-9]+)?">`
}

function setup() {
	let inIframe = (window !== window.parent)
	if (inIframe) {
		document.getElementById("top-nav").style.display = "none"
	}
	document.getElementById("check").addEventListener("click", check)
	document.getElementById("restart").onclick = function () {
		resetGame()
		localStorage["checkResult"] = ""
		redraw()
	}
	document.getElementById("reset").onclick = function () {
		setBest(0)
		redraw()
	}

	document.querySelectorAll("input[name='level']").forEach((input) => {
		input.onclick = (event) => {
			setLevel(event.target.id, event.target.parentElement.innerText)
		}
		if (input.id == localStorage["level"]) {
			input.checked = true
		}
	})

	const wheel = document.querySelector(".wheel .wheel-inner")
	let added = ITEMS - wheel.childElementCount
	for (let i = 0; i < added; i++) {
		wheel.appendChild(wheel.children[0].cloneNode(true))
	}
	segments = Array.from(wheel.children)

	if (Number(localStorage["hitCount"])) {
		resetWheel()
		loadWheel()
	} else {
		resetGame()
		localStorage["checkResult"] = ""
	}
	redraw()
}


M.AutoInit();
setup();
