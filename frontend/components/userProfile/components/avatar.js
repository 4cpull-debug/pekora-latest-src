import { useEffect, useState } from "react";
import { createUseStyles } from "react-jss"
import { getAvatar } from "../../../services/avatar";
import { getItemUrl } from "../../../services/catalog";
import ItemImage from "../../itemImage";
import PlayerImage3D from "../../playerImage3D"
import Subtitle from "./subtitle"
import Link from "../../link";
import { getAssetRestrictions } from "../../../services/develop";

const useAvatarStyles = createUseStyles({
    avatarImageWrapper: {
        maxWidth: '420px',
        minHeight: '352px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    assetContainerCard: {
        background: '#3b7599',
        height: '100%',
        borderRadius: 0,
        border: '0!important'
    },
    avatarImageCard: {
        borderRadius: 0,
        border: 0,
        position: "relative",
        minHeight: 300,
    },
    pagination: {
        textAlign: 'center',
        marginBottom: 0,
        color: 'white',
        fontSize: '28px',
        fontFamily: 'serif',
        '&>span': {
            cursor: 'pointer',
        }
    },
    disabledPagination: {},
    restrictionsContainer: {
        position: 'absolute',
        bottom: -3,
        left: -3,
        overflow: 'hidden',
        borderBottomLeftRadius: 10.5,
    },
    
    thumbnail3DButtonContainer: {
        display: 'flex',
        position: 'absolute',
        top: 15,
        right: 15,
        zIndex: 3,
    },
    thumbnail3DButton: {
        padding: 9,
        fontSize: "18px!important",
        lineHeight: "100%!important",
        minHeight: 32,
    },
    avatarImageSpinner: {
        display: 'flex',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        top: 0,
        height: '100%',
        width: '100%',
        zIndex: 2,
    },
});

const Avatar = props => {
    const s = useAvatarStyles();
    const { userId } = props;
    const assetsLimit = 8;
    const [assets, setAssets] = useState(null);
    const [selectedAssets, setSelectedAssets] = useState(null);
    const [assetPages, setAssetPages] = useState(1);
    const [assetPage, setAssetPage] = useState(1);
    
    useEffect(async () => {
        let avatar = await getAvatar({ userId });
        let assetIds = avatar.assets.map(d => d.id);
        let assetRestrictions = await getAssetRestrictions(assetIds);
        let avatarAssets = avatar.assets.map(asset => {
            let restriction = assetRestrictions.find(d => d.assetId === asset.id);
            return {
                ...asset,
                isLimited: restriction.isLimited,
                isLimitedUnique: restriction.isLimitedUnique,
            };
        });
        setAssets(avatarAssets);
        setSelectedAssets(avatarAssets.slice(0, assetsLimit));
        setAssetPage(1);
        setAssetPages(Math.ceil(avatarAssets.length / assetsLimit));
    }, [userId]);
    
    useEffect(async () => {
        if (thumbType === 1 && !store?.userAv3D?.camera) {
            await thumb3D.Stop();
            feedback.addFeedback("3D Render not available, please try again later", FeedbackType.ERROR);
            setThumbType(0);
            return;
        }
        
        if (thumbType !== 1) {
            await thumb3D.Stop();
        } else if (thumbType === 1 && !thumb3D.isLoadingThumbnail) {
            await thumb3D.LoadThumbnail(store.userAv3D, canvasParentRef.current, set3DReady);
        }
    }, [thumbType, store.userId, userId]);
    
    useEffect(() => {
        if (typeof THREE !== "undefined" && thumb3D.scene === null) {
            thumb3D.Init(300);
        }
        return () => {
            thumb3D.Dispose();
            setThumb3D(new Thumbnail3DHandler());
            setThumbType(0);
        };
    }, [store.userId]);
    
    return <div className='flex marginStuff'>
        <div className='col-12'>
            <Subtitle>Currently Wearing</Subtitle>
        </div>
        <div className='col-12 col-lg-6 pe-0'>
            <div className={'card ' + s.avatarImageCard}>
                <div className={s.avatarImageWrapper}>
                    <PlayerImage3D userId={userId} />
                </div>
            </div>
        </div>
        <div className='col-12 col-lg-6 ps-0'>
            <div className={'card ' + s.assetContainerCard}>
                <div className='flex ps-4 pe-4 pt-4 pb-4'>
                    {selectedAssets && selectedAssets.map(v => {
                        return <div className='col-3 pt-2 ps-1 pe-1' key={v.id}>
                            <div className='card' title={v.name}>
                                <Link href={getItemUrl({ name: v.name, assetId: v.id })}>
                                    <a title={v.name} href={getItemUrl({ name: v.name, assetId: v.id })}>
                                        <ItemImage id={v.id} className='pt-0'/>
                                    </a>
                                </Link>
                                <div className={s.restrictionsContainer}>
                                    {
                                        v.isLimitedUnique ?
                                        <span className="icon-limited-unique-label"/>
                                        : v.isLimited ?
                                        <span className="icon-limited-label"/>
                                        : null
                                    }
                                </div>
                            </div>
                        </div>
                    })}
                </div>
                <div className='flex'>
                    <div className='col-12'>
                        {
                            assetPages > 1 && <p className={s.pagination}>
                                {
                                    [...new Array(assetPages)].map((_, v) => {
                                        const disabled = (v + 1) === assetPage;
                                        if (disabled) {
                                            return <span className={s.disabledPagination}>●</span>
                                        }
                                        return <span onClick={() => {
                                            setAssetPage(v + 1);
                                            let offset = (v + 1) * assetsLimit - assetsLimit;
                                            setSelectedAssets(assets.slice(offset, offset + assetsLimit));
                                        }}>○</span>
                                    })
                                }
                            </p>
                        }
                    </div>
                </div>
            </div>
        </div>
    </div>
}

export default Avatar;