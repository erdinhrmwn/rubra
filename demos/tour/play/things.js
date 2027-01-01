// Everything on the card, by the number that the game knows it by. 0 is the picture of the screen.

export const things = [null];
const free = [];

export function keep(thing) {
    const number = free.pop() ?? things.length;
    things[number] = thing;
    return number;
}

export function letGo(number) {
    things[number] = null;
    free.push(number);
}
