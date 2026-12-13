import React, { useState } from 'react';
import './OrderView.css';
import { useData } from '../../../context/DataContext';

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrdersView() {
    const { orders, updateOrderStatus, loading, error } = useData();
    const [statusFilter, setStatusFilter] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');
    const [updatingId, setUpdatingId] = useState(null);
    const [actionError, setActionError] = useState('');

    const calculateOrderTotal = (order) => {
        if (order.totalAmount !== undefined && order.totalAmount !== null) {
            return Number(order.totalAmount);
        }
        return (order.items || []).reduce((total, item) => {
            const price = Number(item.pricePerCarton || item.price || 0);
            const qty = Number(item.quantity || item.qty || 1);
            return total + price * qty;
        }, 0);
    };

    const handleStatusChange = async (order, newStatus) => {
        const targetId = order.id || order.orderId;
        if (!targetId || order.status === newStatus) return;

        setUpdatingId(targetId);
        setActionError('');
        try {
            await updateOrderStatus(targetId, newStatus);
        } catch (err) {
            setActionError(err.message || `Failed to update status for ${order.orderId}`);
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredOrders = orders.filter((order) => {
        const currentStatus = order.status || 'Pending';
        const matchesStatus = statusFilter === 'All' || currentStatus === statusFilter;

        const query = searchTerm.toLowerCase().trim();
        if (!query) return matchesStatus;

        const matchesQuery =
            order.orderId?.toLowerCase().includes(query) ||
            order.customerUsername?.toLowerCase().includes(query) ||
            order.customerName?.toLowerCase().includes(query) ||
            order.address?.toLowerCase().includes(query);

        return matchesStatus && matchesQuery;
    });

    if (loading) {
        return (
            <div className="orders-view-container">
                <h2 className="orders-view-title">Order Management</h2>
                <p className="orders-view-empty">Loading wholesale orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="orders-view-container">
                <h2 className="orders-view-title">Order Management</h2>
                <p className="orders-view-empty" style={{ color: '#f87171' }}>{error}</p>
            </div>
        );
    }

    return (
        <div className="orders-view-container">
            <div className="orders-header-bar">
                <h2 className="orders-view-title" style={{ margin: 0 }}>
                    Order Management ({orders.length})
                </h2>

                <input
                    type="text"
                    className="orders-search-input"
                    placeholder="Search Order ID, customer, or address..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="orders-filter-bar">
                {['All', ...ORDER_STATUSES].map((status) => {
                    const count =
                        status === 'All'
                            ? orders.length
                            : orders.filter((o) => (o.status || 'Pending') === status).length;

                    return (
                        <button
                            key={status}
                            type="button"
                            className={`filter-pill ${statusFilter === status ? 'active' : ''}`}
                            onClick={() => setStatusFilter(status)}
                        >
                            {status} ({count})
                        </button>
                    );
                })}
            </div>

            {actionError && (
                <div className="orders-error-banner" role="alert">
                    {actionError}
                </div>
            )}

            {filteredOrders.length === 0 ? (
                <p className="orders-view-empty">
                    {orders.length === 0
                        ? 'No orders have been placed yet.'
                        : 'No orders match the selected filter.'}
                </p>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Delivery Address</th>
                                <th>Items Summary</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order, index) => {
                                const rowKey = order.id || order.orderId || index;
                                const currentStatus = order.status || 'Pending';
                                const isUpdating = updatingId === (order.id || order.orderId);

                                return (
                                    <tr key={rowKey}>
                                        <td className="order-id-col">{order.orderId || order.id}</td>
                                        <td className="date-col">
                                            {order.date && !Number.isNaN(new Date(order.date).getTime())
                                                ? new Date(order.date).toLocaleString('en-IN', {
                                                      dateStyle: 'medium',
                                                      timeStyle: 'short',
                                                  })
                                                : order.date || 'Recent'}
                                        </td>
                                        <td>
                                            <div>@{order.customerUsername || 'Guest'}</div>
                                            {order.customerName && (
                                                <small style={{ opacity: 0.7 }}>{order.customerName}</small>
                                            )}
                                        </td>
                                        <td className="address-col">{order.address}</td>
                                        <td>
                                            <ul className="items-list">
                                                {(order.items || []).map((item, i) => (
                                                    <li key={i}>
                                                        {item.name} (x{item.quantity || item.qty || 1})
                                                    </li>
                                                ))}
                                            </ul>
                                        </td>
                                        <td className="total-col">
                                            ₹{calculateOrderTotal(order).toLocaleString()}
                                        </td>
                                        <td>
                                            <select
                                                className={`status-select status-${currentStatus.toLowerCase()}`}
                                                value={currentStatus}
                                                disabled={isUpdating}
                                                onChange={(e) => handleStatusChange(order, e.target.value)}
                                                aria-label={`Status for order ${order.orderId}`}
                                            >
                                                {ORDER_STATUSES.map((status) => (
                                                    <option key={status} value={status}>
                                                        {status}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}