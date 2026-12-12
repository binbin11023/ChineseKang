export function* sizeRegressionCases() {
  for (const flueType of ['huidong', 'zhidong', 'huadong']) {
    for (const kangL of [1.4, 1.5, 1.6, 2.2, 2.4, 3, 4.2]) {
      for (const kangW of [1.2, 1.6, 1.8, 2, 2.6]) {
        for (const wallT of [0.12, 0.16, 0.24, 0.29, 0.36, 0.37]) {
          yield { flueType, kangL, kangW, wallT };
        }
      }
    }
  }
}
