import React, { useState } from 'react';
import './CustomerView.css';
import { useData } from '../../../context/DataContext';

export default function CustomersView() {
    const { customers, orders, loading, error } = useData();
    const [searchTerm, setSearchTerm] = useState('');

    const getCustomerStats = (customer) => {
        const customerOrders = orders.filter(
            (o) =>
                (customer.username && o.customerUsername?.toLowerCase() === customer.username.toLowerCase()) ||
                (customer.email && o.customerEmail?.toLowerCase() === customer.email.toLowerCase())
        );
        const totalSpent = customerOrders
            .filter((o) => o.status !== 'Cancelled')
            .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

        return { count: customerOrders.length, totalSpent };
    };

    const filteredCustomers = customers.filter((customer) => {
        const query = searchTerm.toLowerCase().trim();
        if (!query) return true;
        return (
            customer.name?.toLowerCase().includes(query) ||
            customer.username?.toLowerCase().includes(query) ||
            customer.email?.toLowerCase().includes(query)
        );
    });

    if (loading) {
        return (
            <div className="admin-customers-container">
                <h2 className="admin-customers-title">Customer Management</h2>
                <p className="admin-customers-empty">Loading wholesale customers...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-customers-container">
                <h2 className="admin-customers-title">Customer Management</h2>
                <p className="admin-customers-empty" style={{ color: '#f87171' }}>{error}</p>
            </div>
        );
    }

    return (
        <div className="admin-customers-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                <h2 className="admin-customers-title" style={{ margin: 0 }}>
                    Customer Management ({customers.length})
                </h2>
                <input
                    type="text"
                    placeholder="Search by name, username, or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        background: 'rgba(255, 255, 255, 0.06)',
                        color: 'inherit',
                        minWidth: '250px'
                    }}
                />
            </div>

            {filteredCustomers.length === 0 ? (
                <p className="admin-customers-empty">
                    {customers.length === 0
                        ? 'No customers have registered yet.'
                        : 'No customers match your search.'}
                </p>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Saved Addresses</th>
                                <th>Orders</th>
                                <th>Join Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map((customer) => {
                                const stats = getCustomerStats(customer);
                                return (
                                    <tr key={customer.id}>
                                        <td>{customer.name || "N/A"}</td>
                                        <td className="text-muted username-col">@{customer.username}</td>
                                        <td>{customer.email}</td>
                                        <td className="address-col">
                                            {customer.addresses && customer.addresses.length > 0 ? (
                                                <ul className="address-list">
                                                    {customer.addresses.map((addr, i) => (
                                                        <li key={i}>{addr}</li>
                                                    ))}
                                                </ul>
                                            ) : customer.address ? (
                                                <span className="text-success">{customer.address}</span>
                                            ) : (
                                                <span className="text-muted">No address added yet</span>
                                            )}
                                        </td>
                                        <td>
                                            {stats.count > 0 ? (
                                                <span>
                                                    <strong>{stats.count}</strong>{' '}
                                                    <span className="text-muted">
                                                        (₹{stats.totalSpent.toLocaleString()})
                                                    </span>
                                                </span>
                                            ) : (
                                                <span className="text-muted">0 orders</span>
                                            )}
                                        </td>
                                        <td className="text-muted">{customer.joinDate || "—"}</td>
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