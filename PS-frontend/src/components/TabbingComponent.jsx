import React, { useState } from 'react';
import '../styles/TabbingComponent.css';
import CardList from './CardList';

const TabbingComponent = () => {
    const [activeTab, setActiveTab] = useState('astrology');
    return (
        <>
            <div className="app-container mt-4">
               
                {/* This is the tab navigation bar */}
                <div className="tab_container ">
                    <button
                        className={`tab-button  ${activeTab === 'astrology' ? 'active' : ''}`}
                        onClick={() => setActiveTab('astrology')}
                    >
                        Astrology
                    </button>
                    <button
                        className={`tab-button  ${activeTab === 'psychology' ? 'active' : ''}`}
                        onClick={() => setActiveTab('psychology')}
                    >
                        Psychology
                    </button>
                </div>
 
                {/* This section displays the content based on the active tab */}
                <div className="container mt-2">
                    <div className="row justify-content-center">
                        <div className="col-md-8" style={{padding:'0'}}>
                            {activeTab === 'astrology' && (
                                <CardList />
                            )}

                            {activeTab === 'psychology' && (
                                <div className="card_body mt-4 mx-3 py-3">
                                    <p className='card_heading text-start'>Psychology Theme</p>
                                    <p className='card_text py-4'>Coming Soon!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};




export default TabbingComponent;
