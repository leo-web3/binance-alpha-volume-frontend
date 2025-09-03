import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TokenData, fetchTokenList } from "@/lib/api";
import { cn, formatDate, formatNumber, formatPrice, getTimeFilter } from "@/lib/utils";
import {
  CalendarDays,
  ChevronsUpDown,
  Github,
  RefreshCw,
  Search,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Image from "next/image";
import React, { useEffect, useMemo, useState } from "react";

type SortKey = keyof TokenData;
type SortOrder = "asc" | "desc";

export default function VolumePage() {
  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("volume24h");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [searchTerm, setSearchTerm] = useState("");
  const [timeFilter, setTimeFilter] = useState("0"); // 0 = all time, 7, 30, 90 days

  useEffect(() => {
    loadTokenData();
  }, []);

  const loadTokenData = async () => {
    try {
      setLoading(true);
      const data = await fetchTokenList();
      setTokens(data);
    } catch (error) {
      console.error("Failed to load token data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc");
    }
  };

  const filteredAndSortedTokens = useMemo(() => {
    const filtered = tokens.filter((token: TokenData) => {
      // Search filter
      const matchesSearch =
        searchTerm === "" ||
        token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.symbol.toLowerCase().includes(searchTerm.toLowerCase());

      // Time filter
      const timeFilterMs = getTimeFilter(Number(timeFilter));
      const matchesTime = timeFilter === "0" || token.listingTime >= timeFilterMs;

      return matchesSearch && matchesTime;
    });

    // Sort
    return filtered.sort((a: TokenData, b: TokenData) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      let comparison = 0;

      if (typeof aVal === "string" && typeof bVal === "string") {
        if (!isNaN(Number(aVal)) && !isNaN(Number(bVal))) {
          comparison = Number(aVal) - Number(bVal);
        } else {
          comparison = aVal.localeCompare(bVal);
        }
      } else if (typeof aVal === "number" && typeof bVal === "number") {
        comparison = aVal - bVal;
      }

      return sortOrder === "asc" ? comparison : -comparison;
    });
  }, [tokens, sortKey, sortOrder, searchTerm, timeFilter]);

  const SortButton = ({
    children,
    sortKey: key,
  }: {
    children: React.ReactNode;
    sortKey: SortKey;
  }) => (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto p-0 font-medium gap-0"
      onClick={() => handleSort(key)}
    >
      {children}
      <ChevronsUpDown className="ml-1 h-3 w-3" />
    </Button>
  );

  if (loading) {
    return (
      <div className="px-3.75 md:px-10 lg:px-24 mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">正在加载代币数据...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3.75 md:px-10 lg:px-24 mx-auto p-6">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="w-full flex justify-center flex-col items-center">
            <h1 className="text-3xl font-bold mb-2">Alpha代币交易量</h1>
            <p className="text-muted-foreground">
              Alpha代币的实时交易量和市场数据 ({filteredAndSortedTokens.length} 个代币)
            </p>
            <a
              href="https://github.com/leo-web3/binance-alpha-volume-frontend"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors flex items-center gap-1 absolute top-2 right-2 bg-black rounded-full p-2"
            >
              <Github className="w-5 h-5 fill-white stroke-white" />
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="搜索代币..."
              value={searchTerm}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <Select value={timeFilter} onValueChange={setTimeFilter}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <CalendarDays className="mr-2 h-4 w-4" />
              <SelectValue placeholder="上市时间" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">全部时间</SelectItem>
              <SelectItem value="7">最近7天</SelectItem>
              <SelectItem value="30">最近30天</SelectItem>
              <SelectItem value="90">最近90天</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={loadTokenData} disabled={loading} className="sm:w-auto">
            <RefreshCw className={cn("mr-2 h-4 w-4", loading && "animate-spin")} />
            {loading ? "刷新中..." : "刷新"}
          </Button>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              <TableHead className="min-w-[150px]">代币</TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="price">价格</SortButton>
              </TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="percentChange24h">24小时涨跌</SortButton>
              </TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="volume24h">24小时交易量</SortButton>
              </TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="marketCap">市值</SortButton>
              </TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="liquidity">流动性</SortButton>
              </TableHead>
              <TableHead className="text-right">
                <SortButton sortKey="listingTime">上市时间</SortButton>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedTokens.map((token: TokenData, index: number) => (
              <TableRow key={token.tokenId}>
                <TableCell className="w-12 font-medium text-muted-foreground">
                  {index + 1}
                </TableCell>
                <TableCell className="min-w-[150px]">
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8">
                      <Image
                        src={token.iconUrl}
                        alt={token.symbol}
                        fill
                        className="rounded-full object-cover"
                        onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                          e.currentTarget.src = "/next.svg";
                        }}
                      />
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">{token.symbol}</div>
                      <div className="text-sm text-muted-foreground">{token.name}</div>
                    </div>
                    {token.hotTag && <span className="text-red-800 text-xs">🔥</span>}
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono">${formatPrice(token.price)}</TableCell>
                <TableCell className="text-right">
                  <div
                    className={cn(
                      "flex items-center justify-end gap-1",
                      parseFloat(token.percentChange24h) >= 0 ? "text-green-600" : "text-red-600"
                    )}
                  >
                    {parseFloat(token.percentChange24h) >= 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {parseFloat(token.percentChange24h).toFixed(2)}%
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono">
                  ${formatNumber(token.volume24h)}
                </TableCell>
                <TableCell className="text-right font-mono">
                  ${formatNumber(token.marketCap)}
                </TableCell>
                <TableCell className="text-right font-mono">
                  ${formatNumber(token.liquidity)}
                </TableCell>
                <TableCell className="text-right text-sm text-muted-foreground">
                  {formatDate(token.listingTime)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
