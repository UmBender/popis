// Keyword and type lists of the highlighter (ADR-T70-1). Pure data.

function words(list: string): ReadonlySet<string> {
  return new Set(list.split(/\s+/).filter((word) => word !== ""));
}

export const CPP_KEYWORDS: ReadonlySet<string> = words(`
  alignas alignof break case catch class const constexpr const_cast continue
  decltype default delete do dynamic_cast else enum explicit extern false for
  friend goto if inline mutable namespace new noexcept nullptr operator
  private protected public register reinterpret_cast return sizeof static
  static_assert static_cast struct switch template this throw true try
  typedef typename union using virtual volatile while
`);

export const CPP_TYPES: ReadonlySet<string> = words(`
  auto bool char char16_t char32_t double float int int8_t int16_t int32_t
  int64_t long short signed size_t uint8_t uint16_t uint32_t uint64_t
  unsigned void wchar_t __int128 string vector array deque list map set
  multimap multiset unordered_map unordered_set queue priority_queue stack
  pair tuple bitset ll ull ld vi pii
`);

export const PYTHON_KEYWORDS: ReadonlySet<string> = words(`
  False None True and as assert async await break class continue def del
  elif else except finally for from global if import in is lambda nonlocal
  not or pass raise return try while with yield
`);

export const PYTHON_TYPES: ReadonlySet<string> = words(`
  bool bytearray bytes complex dict float frozenset int list object set str
  tuple
`);

export const BASH_KEYWORDS: ReadonlySet<string> = words(`
  if then else elif fi case esac for select while until do done in function
  time break continue return exit local export readonly declare unset shift
`);
