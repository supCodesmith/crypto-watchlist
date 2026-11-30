
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useAppSelector } from "../../app/hooks";
import { useGetCoinPriceHistoryQuery } from "../../services/cryptoApi";
import "./PriceChart.css";

function PriceChart() {
  const coinIds = useAppSelector((state) => state.watchlist.coinIds);

  const [selectedCoin, setSelectedCoin] = useState(coinIds[0] ?? "");
  const [days, setDays] = useState<"1" | "7" | "30">("7");

  useEffect(() => {
    if (coinIds.length === 0) {
      setSelectedCoin("");
      return;
    }

    if (!coinIds.includes(selectedCoin)) {
      setSelectedCoin(coinIds[0]);
    }
  }, [coinIds, selectedCoin]);

  const {
    currentData,
    isLoading,
    isFetching,
    isError,
  } = useGetCoinPriceHistoryQuery(
    {
      coinId: selectedCoin,
      days,
    },
    {
      skip: !selectedCoin,
    }
  );

  const chartData = (currentData?.prices ?? []).map(
    ([timestamp, price]) => ({
      timestamp,
      price,
    })
  );

  const prices = chartData.map((item) => item.price);

  const highestPrice =
    prices.length > 0 ? Math.max(...prices) : 0;

  const lowestPrice =
    prices.length > 0 ? Math.min(...prices) : 0;

  const averagePrice =
    prices.length > 0
      ? prices.reduce((total, price) => total + price, 0) /
        prices.length
      : 0;

  const firstPrice = prices[0] ?? 0;
  const latestPrice = prices[prices.length - 1] ?? 0;

  const periodChange =
    firstPrice > 0
      ? ((latestPrice - firstPrice) / firstPrice) * 100
      : 0;

  const formatUsd = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 4,
    }).format(value);

  const formatDate = (timestamp: number) =>
    new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

  const coinName = (coinId: string) =>
    coinId
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  return (
    <section className="price-chart-section">
      <div className="price-chart-heading">
        <div>
          <span className="chart-eyebrow">MARKET ANALYSIS</span>
          <h2>Price History</h2>
          <p>Track cryptocurrency price movements over time.</p>
        </div>

        {isFetching && (
          <span className="chart-updating">Updating chart...</span>
        )}
      </div>

      {coinIds.length === 0 ? (
        <div className="chart-empty-state">
          <h3>Your chart is waiting</h3>
          <p>Add a cryptocurrency to your watchlist to view its price history.</p>
        </div>
      ) : (
        <>
          <div className="chart-controls">
            <div className="chart-coin-control">
              <label htmlFor="chart-coin">SELECT ASSET</label>
              <select
                id="chart-coin"
                value={selectedCoin}
                onChange={(event) => setSelectedCoin(event.target.value)}
              >
                {coinIds.map((coinId) => (
                  <option key={coinId} value={coinId}>
                    {coinName(coinId)}
                  </option>
                ))}
              </select>
            </div>

            <div className="chart-range-control" aria-label="Chart time range">
              {(["1", "7", "30"] as const).map((range) => (
                <button
                  key={range}
                  type="button"
                  className={days === range ? "active" : ""}
                  onClick={() => setDays(range)}
                  aria-pressed={days === range}
                >
                  {range === "1"
                    ? "24H"
                    : `${range}D`}
                </button>
              ))}
            </div>
          </div>

          {isLoading && (
            <div className="chart-message">
              Loading price history...
            </div>
          )}

          {isError && (
            <div className="chart-message chart-error">
              Unable to load price history. Please try again.
            </div>
          )}

          {!isLoading && !isError && chartData.length > 0 && (
            <>
              <div className="chart-stats-grid">
                <div className="chart-stat-card">
                  <span>Highest Price</span>
                  <strong>{formatUsd(highestPrice)}</strong>
                </div>

                <div className="chart-stat-card">
                  <span>Lowest Price</span>
                  <strong>{formatUsd(lowestPrice)}</strong>
                </div>

                <div className="chart-stat-card">
                  <span>Average Price</span>
                  <strong>{formatUsd(averagePrice)}</strong>
                </div>

                <div className="chart-stat-card">
                  <span>Period Change</span>
                  <strong
                    className={
                      periodChange >= 0
                        ? "chart-positive"
                        : "chart-negative"
                    }
                  >
                    {periodChange >= 0 ? "+" : ""}
                    {periodChange.toFixed(2)}%
                  </strong>
                </div>
              </div>

              <div className="price-chart-panel">
                <div className="price-chart-panel-heading">
                  <div>
                    <span>PRICE MOVEMENT</span>
                    <h3>{coinName(selectedCoin)}</h3>
                  </div>
                  <span className="chart-currency">USD</span>
                </div>

                <div className="price-chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={chartData}
                      margin={{
                        top: 15,
                        right: 12,
                        left: 12,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        stroke="var(--chart-grid)"
                        strokeDasharray="4 5"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="timestamp"
                        type="number"
                        domain={["dataMin", "dataMax"]}
                        tickFormatter={formatDate}
                        minTickGap={35}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "var(--chart-muted)",
                          fontSize: 11,
                        }}
                      />

                      <YAxis
                        domain={["auto", "auto"]}
                        tickFormatter={(value) =>
                          formatUsd(Number(value))
                        }
                        width={90}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: "var(--chart-muted)",
                          fontSize: 10,
                        }}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "var(--chart-tooltip-bg)",
                          border: "1px solid var(--chart-border)",
                          borderRadius: "10px",
                          color: "var(--chart-text)",
                          boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
                          fontSize: "12px",
                        }}
                        labelStyle={{
                          color: "var(--chart-muted)",
                          marginBottom: "5px",
                        }}
                        labelFormatter={(value) =>
                          new Date(Number(value)).toLocaleString()
                        }
                        formatter={(value) =>
                          formatUsd(Number(value))
                        }
                      />

                      <Line
                        type="monotone"
                        dataKey="price"
                        stroke="var(--accent-color)"
                        strokeWidth={2.5}
                        dot={false}
                        activeDot={{
                          r: 5,
                          fill: "var(--accent-color)",
                          stroke: "var(--chart-tooltip-bg)",
                          strokeWidth: 2,
                        }}
                        animationDuration={700}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}

          {!isLoading && !isError && chartData.length === 0 && (
            <div className="chart-message">
              No historical price data available.
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default PriceChart;
