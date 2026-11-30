
import { useEffect, useState, type FormEvent } from "react";

import { useAppDispatch, useAppSelector } from "../../app/hooks";
import {
  alertAdded,
  alertRemoved,
  alertTriggered,
  alertUpdated,
  alertReset,
} from "./alertsSlice";

import { useGetCoinsMarketsQuery } from "../../services/cryptoApi";
import "./Alerts.css";

function Alerts() {
  const dispatch = useAppDispatch();

  const coinIds = useAppSelector((state) => state.watchlist.coinIds);
  const alerts = useAppSelector((state) => state.alerts.alerts);

  const [selectedCoin, setSelectedCoin] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [condition, setCondition] = useState<"above" | "below">("above");

  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [editTargetPrice, setEditTargetPrice] = useState("");
  const [editCondition, setEditCondition] = useState<"above" | "below">("above");

  const [permission, setPermission] = useState(
    typeof Notification === "undefined"
      ? "unsupported"
      : Notification.permission
  );

  const {
    data: coins = [],
    isLoading,
    isError,
  } = useGetCoinsMarketsQuery(coinIds, {
    skip: coinIds.length === 0,
    pollingInterval: 60000,
  });

  const formatUsd = (price: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 8,
    }).format(price);

  const formatCoinName = (coinId: string) =>
    coinId
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      setPermission("unsupported");
      return;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
  };

  useEffect(() => {
    alerts.forEach((alert) => {
      if (alert.isTriggered || permission !== "granted") return;

      const coin = coins.find((item) => item.id === alert.coinId);

      if (!coin || coin.current_price === null) return;

      const isConditionMet =
        alert.condition === "above"
          ? coin.current_price >= alert.targetPrice
          : coin.current_price <= alert.targetPrice;

      if (isConditionMet) {
        try {
          new Notification(`${alert.coinName} price alert`, {
            body: `${alert.coinName} is now ${formatUsd(
              coin.current_price
            )}. Your target was ${formatUsd(alert.targetPrice)}.`,
          });

          dispatch(alertTriggered(alert.id));
        } catch (error) {
          console.error("Unable to send notification:", error);
        }
      }
    });
  }, [alerts, coins, dispatch, permission]);

  const handleAddAlert = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const price = Number(targetPrice);

    if (!selectedCoin || !Number.isFinite(price) || price <= 0) {
      return;
    }

    dispatch(
      alertAdded({
        id: crypto.randomUUID(),
        coinId: selectedCoin,
        coinName: formatCoinName(selectedCoin),
        targetPrice: price,
        condition,
        isTriggered: false,
      })
    );

    setSelectedCoin("");
    setTargetPrice("");
    setCondition("above");
  };

  const handleEdit = (
    id: string,
    currentPrice: number,
    currentCondition: "above" | "below"
  ) => {
    setEditingAlertId(id);
    setEditTargetPrice(String(currentPrice));
    setEditCondition(currentCondition);
  };

  const handleUpdateAlert = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const price = Number(editTargetPrice);

    if (!editingAlertId || !Number.isFinite(price) || price <= 0) {
      return;
    }

    dispatch(
      alertUpdated({
        id: editingAlertId,
        targetPrice: price,
        condition: editCondition,
      })
    );

    setEditingAlertId(null);
    setEditTargetPrice("");
  };

  const handleCancelEdit = () => {
    setEditingAlertId(null);
    setEditTargetPrice("");
  };

  return (
    <section className="alerts-section">
      <div className="alerts-heading">
        <div>
          <span className="alerts-eyebrow">PRICE MONITORING</span>
          <h2>Price Alerts</h2>
          <p>Get notified when a cryptocurrency reaches your target price.</p>
        </div>
        <span className="alerts-count">
          {alerts.length} {alerts.length === 1 ? "alert" : "alerts"}
        </span>
      </div>

      <div className="notification-panel">
        <div className="notification-info">
          <div className="notification-icon">
            <span>♧</span>
          </div>
          <div>
            <strong>Price notifications</strong>
            <p>
              {permission === "granted"
                ? "Notifications are enabled on this device."
                : permission === "denied"
                  ? "Notifications are blocked in your browser settings."
                  : permission === "unsupported"
                    ? "Your browser does not support notifications."
                    : "Enable notifications to receive price alerts."}
            </p>
          </div>
        </div>

        <button
          className="notification-button"
          type="button"
          onClick={requestNotificationPermission}
          disabled={permission === "granted" || permission === "unsupported"}
        >
          {permission === "granted"
            ? "Enabled"
            : permission === "denied"
              ? "Blocked"
              : "Enable Notifications"}
        </button>
      </div>

      <div className="alert-form-panel">
        <div className="alert-panel-heading">
          <div>
            <h3>Create a new alert</h3>
            <p>Set a price and choose when you want to be notified.</p>
          </div>
        </div>

        <form className="alert-form" onSubmit={handleAddAlert}>
          <div className="alert-field">
            <label htmlFor="alert-coin">Cryptocurrency</label>
            <select
              id="alert-coin"
              value={selectedCoin}
              onChange={(event) => setSelectedCoin(event.target.value)}
              required
            >
              <option value="">Choose a coin</option>
              {coinIds.map((coinId) => (
                <option key={coinId} value={coinId}>
                  {formatCoinName(coinId)}
                </option>
              ))}
            </select>
          </div>

          <div className="alert-field">
            <label htmlFor="target-price">Target price (USD)</label>
            <input
              id="target-price"
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 65000"
              value={targetPrice}
              onChange={(event) => setTargetPrice(event.target.value)}
              required
            />
          </div>

          <div className="alert-field">
            <label htmlFor="alert-condition">Condition</label>
            <select
              id="alert-condition"
              value={condition}
              onChange={(event) =>
                setCondition(event.target.value as "above" | "below")
              }
            >
              <option value="above">Price goes above</option>
              <option value="below">Price goes below</option>
            </select>
          </div>

          <div className="alert-submit-field">
            <button
              className="add-alert-button"
              type="submit"
              disabled={coinIds.length === 0}
            >
              <span>+</span> Add Alert
            </button>
          </div>
        </form>
      </div>

      <div className="saved-alerts">
        <div className="saved-alerts-heading">
          <div>
            <h3>Your Saved Alerts</h3>
            <p>Manage your active price targets.</p>
          </div>
        </div>

        {isLoading && (
          <div className="alert-message">Loading prices...</div>
        )}

        {isError && (
          <div className="alert-message alert-error">
            Unable to load prices for alert monitoring.
          </div>
        )}

        {alerts.length === 0 ? (
          <div className="alert-empty-state">
            <div className="alert-empty-icon">♧</div>
            <strong>No price alerts yet</strong>
            <p>Create your first alert to start tracking a price target.</p>
          </div>
        ) : (
          <div className="alert-list">
            {alerts.map((alert) => {
              const coin = coins.find((item) => item.id === alert.coinId);
              const currentPrice = coin?.current_price ?? null;

              const conditionMet =
                currentPrice !== null &&
                (alert.condition === "above"
                  ? currentPrice >= alert.targetPrice
                  : currentPrice <= alert.targetPrice);

              return (
                <article className="alert-card" key={alert.id}>
                  <div className="alert-card-main">
                    <div className="alert-coin-icon">
                      {alert.coinName.charAt(0).toUpperCase()}
                    </div>

                    <div className="alert-coin-details">
                      <strong>{alert.coinName}</strong>
                      <span>
                        {alert.condition === "above" ? "Above" : "Below"}{" "}
                        {formatUsd(alert.targetPrice)}
                      </span>
                    </div>

                    <span
                      className={`alert-status ${
                        alert.isTriggered ? "triggered" : "active"
                      }`}
                    >
                      {alert.isTriggered ? "Triggered" : "Active"}
                    </span>
                  </div>

                  <div className="alert-card-details">
                    <div>
                      <span>Current price</span>
                      <strong>
                        {currentPrice !== null
                          ? formatUsd(currentPrice)
                          : "Loading..."}
                      </strong>
                    </div>

                    <div>
                      <span>Target price</span>
                      <strong>{formatUsd(alert.targetPrice)}</strong>
                    </div>
                  </div>

                  {editingAlertId === alert.id ? (
                    <form
                      className="alert-edit-form"
                      onSubmit={handleUpdateAlert}
                    >
                      <div className="alert-field">
                        <label htmlFor={`edit-price-${alert.id}`}>
                          New target price
                        </label>
                        <input
                          id={`edit-price-${alert.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={editTargetPrice}
                          onChange={(event) =>
                            setEditTargetPrice(event.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="alert-field">
                        <label htmlFor={`edit-condition-${alert.id}`}>
                          New condition
                        </label>
                        <select
                          id={`edit-condition-${alert.id}`}
                          value={editCondition}
                          onChange={(event) =>
                            setEditCondition(
                              event.target.value as "above" | "below"
                            )
                          }
                        >
                          <option value="above">Price goes above</option>
                          <option value="below">Price goes below</option>
                        </select>
                      </div>

                      <div className="alert-card-actions">
                        <button className="alert-action-primary" type="submit">
                          Save Changes
                        </button>
                        <button
                          className="alert-action-secondary"
                          type="button"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="alert-card-footer">
                      <div className="alert-card-actions">
                        <button
                          className="alert-action-secondary"
                          type="button"
                          onClick={() =>
                            handleEdit(
                              alert.id,
                              alert.targetPrice,
                              alert.condition
                            )
                          }
                        >
                          Edit
                        </button>

                        {alert.isTriggered && (
                          <button
                            className="alert-action-secondary"
                            type="button"
                            disabled={conditionMet || currentPrice === null}
                            onClick={() => dispatch(alertReset(alert.id))}
                          >
                            Reset
                          </button>
                        )}

                        <button
                          className="alert-action-remove"
                          type="button"
                          onClick={() => dispatch(alertRemoved(alert.id))}
                        >
                          Remove
                        </button>
                      </div>

                      {alert.isTriggered && conditionMet && (
                        <p className="alert-reset-note">
                          The target condition is still met. Wait for the price
                          to move back before resetting this alert.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default Alerts;
