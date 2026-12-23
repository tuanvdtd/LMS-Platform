import type { Language } from '@/types/exercise';

// Starter có sẵn khung đọc stdin / in stdout. Giảng viên thêm ngôn ngữ → điền mẫu này.
export const STARTER_TEMPLATES: Record<Language, string> = {
  javascript: `const lines = require('fs').readFileSync(0, 'utf8').trim().split('\\n');

function solve(lines) {
  // TODO: viết code ở đây
  return '';
}

console.log(solve(lines));
`,
  python: `import sys


def solve(lines):
    # TODO: viết code ở đây
    return ''


lines = sys.stdin.read().strip().split('\\n')
print(solve(lines))
`,
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    // TODO: đọc input từ cin, in kết quả ra cout
    return 0;
}
`,
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        // TODO: đọc input từ in, in kết quả bằng System.out.println
    }
}

// Khai báo lớp khác ở dưới lớp Main
`,
  csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static void Main()
    {
        // TODO: đọc input bằng Console.ReadLine(), in kết quả bằng Console.WriteLine()
    }
}
`,
};
